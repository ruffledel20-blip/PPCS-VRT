/**
 * PPCS dependency integrity rules — pure validation helper.
 *
 * WP-01 preparation only. This file performs no Sheets/Drive I/O, does not
 * authenticate or authorize a user, and does not write dependency records.
 *
 * The caller MUST:
 * - read authoritative endpoint/dependency rows on the server;
 * - build Ancestors from the validated WBS parent chain (never browser input);
 * - perform permission, project-scope and workflow authorization separately;
 * - run the read/validate/write sequence under a suitable server-side lock,
 *   re-reading the relevant rows while holding the lock to prevent races;
 * - append an audit event after a successful controlled change.
 *
 * Input endpoint record shape:
 * {
 *   Entity_Type: 'Activity' | 'Task' | 'Sub_Task' | 'Milestone',
 *   Entity_ID: string,
 *   Project_ID: string,
 *   Ancestors: [{ Entity_Type: string, Entity_ID: string }, ...]
 * }
 *
 * Ancestors is derived in memory from the authoritative parent chain. It is
 * not a stored field and must not be supplied by the browser.
 */

var PPCS_DEPENDENCY_ENDPOINT_TYPES_ = {
  Activity: true,
  Task: true,
  Sub_Task: true,
  Milestone: true
};

var PPCS_DEPENDENCY_RELATIONSHIP_TYPES_ = {
  FS: true,
  SS: true,
  FF: true,
  SF: true
};

/**
 * Validate an active dependency create or update candidate.
 *
 * candidate uses the canonical Dependencies column names. Dependency_ID is
 * omitted for a create and supplied when updating an existing active row.
 * existingDependencies contains the current project's dependency rows (or
 * all rows; rows for other projects are ignored).
 *
 * Returns { valid: true, code: 'VALID' } or
 * { valid: false, code: '...', message: '...' }.
 */
function PPCS_validateDependencyCandidate_(candidate, existingDependencies, endpointRecords) {
  if (!candidate || typeof candidate !== 'object') {
    return PPCS_dependencyFailure_('INVALID_CANDIDATE', 'A dependency candidate is required.');
  }
  if (!Array.isArray(existingDependencies) || !Array.isArray(endpointRecords)) {
    return PPCS_dependencyFailure_('INVALID_VALIDATION_CONTEXT', 'Existing dependencies and endpoint records must be arrays.');
  }

  var projectId = PPCS_nonEmptyText_(candidate.Project_ID);
  var predecessorType = PPCS_nonEmptyText_(candidate.Predecessor_Type);
  var predecessorId = PPCS_nonEmptyText_(candidate.Predecessor_ID);
  var successorType = PPCS_nonEmptyText_(candidate.Successor_Type);
  var successorId = PPCS_nonEmptyText_(candidate.Successor_ID);
  var relationshipType = PPCS_nonEmptyText_(candidate.Relationship_Type);
  var lagDays = candidate.Lag_Days;
  var hasUpdateId = candidate.Dependency_ID !== undefined && candidate.Dependency_ID !== null;
  var updateId = PPCS_nonEmptyText_(candidate.Dependency_ID);
  if (hasUpdateId && !updateId) {
    return PPCS_dependencyFailure_('INVALID_DEPENDENCY_ID', 'Dependency_ID must be a non-empty text ID when supplied for an update.');
  }

  if (!projectId) return PPCS_dependencyFailure_('PROJECT_REQUIRED', 'Project_ID is required.');
  if (!PPCS_DEPENDENCY_ENDPOINT_TYPES_[predecessorType]) {
    return PPCS_dependencyFailure_('INVALID_PREDECESSOR_TYPE', 'Predecessor_Type is not an eligible schedule entity.');
  }
  if (!PPCS_DEPENDENCY_ENDPOINT_TYPES_[successorType]) {
    return PPCS_dependencyFailure_('INVALID_SUCCESSOR_TYPE', 'Successor_Type is not an eligible schedule entity.');
  }
  if (!predecessorId || !successorId) {
    return PPCS_dependencyFailure_('ENDPOINT_ID_REQUIRED', 'Both predecessor and successor IDs are required.');
  }
  if (!PPCS_DEPENDENCY_RELATIONSHIP_TYPES_[relationshipType]) {
    return PPCS_dependencyFailure_('INVALID_RELATIONSHIP_TYPE', 'Relationship_Type must be FS, SS, FF or SF.');
  }
  if (typeof lagDays !== 'number' || !isFinite(lagDays) || Math.floor(lagDays) !== lagDays || lagDays < 0) {
    return PPCS_dependencyFailure_('INVALID_LAG', 'Lag_Days must be a whole number greater than or equal to zero.');
  }
  if (candidate.Status !== undefined && candidate.Status !== 'Active') {
    return PPCS_dependencyFailure_('CANDIDATE_NOT_ACTIVE', 'This validator accepts active dependency create/update candidates only.');
  }

  var predecessorKey = PPCS_dependencyNodeKey_(predecessorType, predecessorId);
  var successorKey = PPCS_dependencyNodeKey_(successorType, successorId);
  if (predecessorKey === successorKey) {
    return PPCS_dependencyFailure_('SELF_DEPENDENCY', 'A schedule item cannot depend on itself.');
  }

  var endpointIndexResult = PPCS_buildDependencyEndpointIndex_(endpointRecords);
  if (!endpointIndexResult.valid) return endpointIndexResult;
  var endpointIndex = endpointIndexResult.index;
  var predecessor = endpointIndex[predecessorKey];
  var successor = endpointIndex[successorKey];

  if (!predecessor || !successor) {
    return PPCS_dependencyFailure_('ENDPOINT_NOT_FOUND', 'Both dependency endpoints must exist in their matching entity tables.');
  }
  if (predecessor.Project_ID !== projectId || successor.Project_ID !== projectId) {
    return PPCS_dependencyFailure_('PROJECT_SCOPE_MISMATCH', 'Both endpoints must belong to the dependency Project_ID.');
  }
  if (PPCS_isAncestor_(predecessor, successor) || PPCS_isAncestor_(successor, predecessor)) {
    return PPCS_dependencyFailure_('ANCESTOR_DESCENDANT_DEPENDENCY', 'Dependencies between a WBS parent and its descendant are not allowed.');
  }

  var updateFound = !updateId;
  var duplicateKey = PPCS_dependencyUniqueKey_(
    projectId, predecessorType, predecessorId, successorType, successorId, relationshipType
  );
  var graph = new Map();
  var seenDependencyIds = Object.create(null);

  for (var i = 0; i < existingDependencies.length; i++) {
    var row = existingDependencies[i];
    if (!row || row.Status !== 'Active') continue;

    var rowProjectId = PPCS_nonEmptyText_(row.Project_ID);
    if (!rowProjectId) {
      return PPCS_dependencyFailure_('EXISTING_DEPENDENCY_INVALID', 'An active existing dependency has no Project_ID.');
    }
    var existingId = PPCS_nonEmptyText_(row.Dependency_ID);
    if (!existingId) {
      return PPCS_dependencyFailure_('EXISTING_DEPENDENCY_INVALID', 'An active existing dependency has no valid Dependency_ID.');
    }
    if (seenDependencyIds[existingId]) {
      return PPCS_dependencyFailure_('EXISTING_DEPENDENCY_INVALID', 'Active dependency IDs are not unique.');
    }
    seenDependencyIds[existingId] = true;

    if (updateId && existingId === updateId) {
      if (rowProjectId !== projectId) {
        return PPCS_dependencyFailure_('DEPENDENCY_UPDATE_PROJECT_MISMATCH', 'An existing dependency cannot be reassigned to another project.');
      }
      updateFound = true;
      continue;
    }
    if (rowProjectId !== projectId) continue;

    var rowPredType = PPCS_nonEmptyText_(row.Predecessor_Type);
    var rowPredId = PPCS_nonEmptyText_(row.Predecessor_ID);
    var rowSuccType = PPCS_nonEmptyText_(row.Successor_Type);
    var rowSuccId = PPCS_nonEmptyText_(row.Successor_ID);
    var rowRelationship = PPCS_nonEmptyText_(row.Relationship_Type);

    if (!PPCS_DEPENDENCY_ENDPOINT_TYPES_[rowPredType] ||
        !PPCS_DEPENDENCY_ENDPOINT_TYPES_[rowSuccType] ||
        !rowPredId || !rowSuccId ||
        !PPCS_DEPENDENCY_RELATIONSHIP_TYPES_[rowRelationship]) {
      return PPCS_dependencyFailure_('EXISTING_DEPENDENCY_INVALID', 'An active dependency in this project has invalid endpoint or relationship data.');
    }

    var rowPredKey = PPCS_dependencyNodeKey_(rowPredType, rowPredId);
    var rowSuccKey = PPCS_dependencyNodeKey_(rowSuccType, rowSuccId);
    if (!endpointIndex[rowPredKey] || !endpointIndex[rowSuccKey] ||
        endpointIndex[rowPredKey].Project_ID !== projectId ||
        endpointIndex[rowSuccKey].Project_ID !== projectId) {
      return PPCS_dependencyFailure_('EXISTING_DEPENDENCY_INVALID', 'An active dependency references a missing or cross-project endpoint.');
    }

    var existingUniqueKey = PPCS_dependencyUniqueKey_(
      rowProjectId, rowPredType, rowPredId, rowSuccType, rowSuccId, rowRelationship
    );
    if (existingUniqueKey === duplicateKey) {
      return PPCS_dependencyFailure_('DUPLICATE_DEPENDENCY', 'An active dependency already exists for these directed endpoints and relationship type. Update its lag instead of creating another row.');
    }

    PPCS_addDependencyEdge_(graph, rowPredKey, rowSuccKey);
  }

  if (!updateFound) {
    return PPCS_dependencyFailure_('DEPENDENCY_TO_UPDATE_NOT_FOUND', 'The active dependency selected for update was not found.');
  }

  if (PPCS_graphHasCycle_(graph)) {
    return PPCS_dependencyFailure_('EXISTING_GRAPH_CYCLIC', 'The existing active dependency graph already contains a cycle; resolve it before changing dependencies.');
  }

  // The proposed edge predecessor -> successor creates a cycle exactly when
  // successor can already reach predecessor in the current graph.
  if (PPCS_graphHasPath_(graph, successorKey, predecessorKey)) {
    return PPCS_dependencyFailure_('DEPENDENCY_CYCLE', 'This dependency would create a scheduling cycle.');
  }

  return { valid: true, code: 'VALID', message: 'Dependency passes the defined structural checks.' };
}

function PPCS_buildDependencyEndpointIndex_(endpointRecords) {
  var index = Object.create(null);

  for (var i = 0; i < endpointRecords.length; i++) {
    var record = endpointRecords[i];
    if (!record || typeof record !== 'object') {
      return PPCS_dependencyFailure_('INVALID_ENDPOINT_METADATA', 'Endpoint metadata contains an invalid record.');
    }

    var type = PPCS_nonEmptyText_(record.Entity_Type);
    var id = PPCS_nonEmptyText_(record.Entity_ID);
    var projectId = PPCS_nonEmptyText_(record.Project_ID);
    if (!PPCS_DEPENDENCY_ENDPOINT_TYPES_[type] || !id || !projectId || !Array.isArray(record.Ancestors)) {
      return PPCS_dependencyFailure_('INVALID_ENDPOINT_METADATA', 'Each endpoint needs an eligible type, ID, Project_ID and server-derived Ancestors array.');
    }

    var key = PPCS_dependencyNodeKey_(type, id);
    if (index[key]) {
      return PPCS_dependencyFailure_('INVALID_ENDPOINT_METADATA', 'Endpoint metadata contains duplicate typed IDs.');
    }

    for (var a = 0; a < record.Ancestors.length; a++) {
      var ancestor = record.Ancestors[a];
      if (!ancestor || !PPCS_nonEmptyText_(ancestor.Entity_Type) || !PPCS_nonEmptyText_(ancestor.Entity_ID)) {
        return PPCS_dependencyFailure_('INVALID_ENDPOINT_METADATA', 'An endpoint ancestor entry is incomplete.');
      }
    }
    index[key] = record;
  }

  return { valid: true, index: index };
}

function PPCS_isAncestor_(possibleAncestor, possibleDescendant) {
  for (var i = 0; i < possibleDescendant.Ancestors.length; i++) {
    var ancestor = possibleDescendant.Ancestors[i];
    if (ancestor.Entity_Type === possibleAncestor.Entity_Type &&
        ancestor.Entity_ID === possibleAncestor.Entity_ID) {
      return true;
    }
  }
  return false;
}

function PPCS_dependencyUniqueKey_(projectId, predecessorType, predecessorId, successorType, successorId, relationshipType) {
  // Lag_Days is intentionally excluded under DEC-032.
  return JSON.stringify([
    projectId, predecessorType, predecessorId,
    successorType, successorId, relationshipType
  ]);
}

function PPCS_dependencyNodeKey_(entityType, entityId) {
  return JSON.stringify([entityType, entityId]);
}

function PPCS_addDependencyEdge_(graph, fromKey, toKey) {
  if (!graph.has(fromKey)) graph.set(fromKey, []);
  graph.get(fromKey).push(toKey);
}

function PPCS_graphHasPath_(graph, startKey, targetKey) {
  var stack = [startKey];
  var visited = new Set();

  while (stack.length) {
    var current = stack.pop();
    if (current === targetKey) return true;
    if (visited.has(current)) continue;
    visited.add(current);

    var next = graph.get(current) || [];
    for (var i = 0; i < next.length; i++) {
      if (!visited.has(next[i])) stack.push(next[i]);
    }
  }
  return false;
}

function PPCS_graphHasCycle_(graph) {
  // Kahn's topological-removal algorithm avoids recursive stack growth on
  // large project dependency graphs.
  var indegree = new Map();

  graph.forEach(function (targets, source) {
    if (!indegree.has(source)) indegree.set(source, 0);
    for (var i = 0; i < targets.length; i++) {
      var target = targets[i];
      if (!indegree.has(target)) indegree.set(target, 0);
      indegree.set(target, indegree.get(target) + 1);
    }
  });

  var queue = [];
  indegree.forEach(function (degree, node) {
    if (degree === 0) queue.push(node);
  });

  var processed = 0;
  for (var q = 0; q < queue.length; q++) {
    var current = queue[q];
    processed++;
    var next = graph.get(current) || [];
    for (var j = 0; j < next.length; j++) {
      var targetNode = next[j];
      var remaining = indegree.get(targetNode) - 1;
      indegree.set(targetNode, remaining);
      if (remaining === 0) queue.push(targetNode);
    }
  }

  return processed !== indegree.size;
}

function PPCS_nonEmptyText_(value) {
  if (typeof value !== 'string') return '';
  var normalized = value.trim();
  return normalized ? normalized : '';
}

function PPCS_dependencyFailure_(code, message) {
  return { valid: false, code: code, message: message };
}
