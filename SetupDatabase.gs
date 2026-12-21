/**
 * PPCS database bootstrap — development foundation only.
 *
 * Source of truth: docs/database/PHYSICAL_COLUMN_REGISTER.md
 * Schema version: 0.1.0-draft
 *
 * IMPORTANT:
 * - This file does not deploy the Web App.
 * - setupDatabase() creates a NEW development spreadsheet and configures it as
 *   Anyone with the link — Editor, as explicitly approved in DEC-038/DEC-039.
 * - Sharing is applied only to the setup-created development database, checked
 *   by its exact name and PPCS development marker in the Drive file description.
 *   A same-named but unrelated workbook is rejected.
 * - It never clears existing rows, deletes tabs, or changes Drive document sharing.
 * - If an existing tab has unexpected headers, setup stops and reports the mismatch.
 * - The schema is still a WP-01 draft; do not use this initializer for production data.
 *
 * Required OAuth scope when using an explicit appsscript.json manifest:
 * https://www.googleapis.com/auth/drive
 */

const PPCS_SCHEMA_VERSION = '0.1.0-draft';
const PPCS_DATABASE_ID_PROPERTY = 'PPCS_DATABASE_ID';
const PPCS_SCHEMA_VERSION_PROPERTY = 'PPCS_SCHEMA_VERSION';
const PPCS_DATABASE_TITLE = 'PPCS Database - Development';
const PPCS_DATABASE_DESCRIPTION_MARKER =
  'PPCS-VRT:DEVELOPMENT-DATABASE:SETUP-OWNED:V1';
const PPCS_DATABASE_SHARING_ACCESS = 'ANYONE_WITH_LINK';
const PPCS_DATABASE_SHARING_PERMISSION = 'EDIT';

/**
 * Canonical worksheet headers copied from the reconciled physical column register.
 * Keep this object aligned with docs/database/PHYSICAL_COLUMN_REGISTER.md.
 */
const PPCS_TABLE_HEADERS = {
  "Users": [
    "User_ID",
    "Email",
    "Display_Name",
    "Account_Status",
    "Created_At",
    "Created_By",
    "Updated_At",
    "Updated_By"
  ],
  "User_Identities": [
    "User_Identity_ID",
    "User_ID",
    "Identity_Provider",
    "Provider_Subject",
    "Verified_Email",
    "Email_Verified",
    "Identity_Status",
    "Linked_At",
    "Linked_By",
    "Revoked_At",
    "Revoked_By"
  ],
  "Auth_Sessions": [
    "Session_ID",
    "User_ID",
    "Token_Hash",
    "Created_At",
    "Expires_At",
    "Last_Seen_At",
    "Revoked_At",
    "Revocation_Reason",
    "Status"
  ],
  "User_Status_History": [
    "Status_Event_ID",
    "User_ID",
    "Previous_Status",
    "New_Status",
    "Changed_By",
    "Changed_At",
    "Reason"
  ],
  "Roles": [
    "Role_ID",
    "Role_Name",
    "Description",
    "Is_System_Role",
    "Status"
  ],
  "Role_Permissions": [
    "Role_Permission_ID",
    "Role_ID",
    "Permission_ID",
    "Scope",
    "Status"
  ],
  "Project_Members": [
    "Project_Member_ID",
    "Project_ID",
    "User_ID",
    "Membership_Status",
    "Start_Date",
    "End_Date"
  ],
  "Security_Audit": [
    "Event_ID",
    "Actor_User_ID",
    "Event_Type",
    "Resource_Type",
    "Resource_ID",
    "Result",
    "Event_At",
    "Correlation_ID",
    "Safe_Details"
  ],
  "Portfolios": [
    "Portfolio_ID",
    "Portfolio_Name",
    "Owner_User_ID",
    "Status"
  ],
  "Projects": [
    "Project_ID",
    "Portfolio_ID",
    "Project_Code",
    "Project_Name",
    "Client_Reference",
    "Start_Date",
    "Finish_Date",
    "Status",
    "Project_Manager_User_ID",
    "Description"
  ],
  "Project_Calendars": [
    "Calendar_ID",
    "Project_ID",
    "Calendar_Name",
    "Calendar_Version",
    "Working_Days",
    "Hours_Per_Day",
    "Time_Zone",
    "Effective_From",
    "Effective_To",
    "Calendar_Status"
  ],
  "Project_Holidays": [
    "Holiday_ID",
    "Calendar_ID",
    "Holiday_Date",
    "Description"
  ],
  "Milestones": [
    "Milestone_ID",
    "Project_ID",
    "Milestone_Name",
    "Baseline_Date",
    "Forecast_Date",
    "Actual_Date",
    "Status"
  ],
  "Project_Baselines": [
    "Baseline_ID",
    "Project_ID",
    "Baseline_Version",
    "Baseline_Status",
    "Created_At",
    "Created_By",
    "Baseline_Name",
    "Project_Calendar_ID",
    "Project_Calendar_Version",
    "Approved_At",
    "Approved_By",
    "Supersedes_Baseline_ID"
  ],
  "Baseline_Items": [
    "Baseline_Item_ID",
    "Baseline_ID",
    "Entity_Type",
    "Entity_ID",
    "Parent_Entity_Type",
    "Parent_Entity_ID",
    "Item_Name_Snapshot",
    "Planned_Start",
    "Planned_Finish",
    "Planned_Duration",
    "Planned_Weight",
    "Budgeted_Cost",
    "Currency",
    "Snapshot_At"
  ],
  "Baseline_Dependencies": [
    "Baseline_Dependency_ID",
    "Baseline_ID",
    "Source_Dependency_ID",
    "Predecessor_Type",
    "Predecessor_ID",
    "Successor_Type",
    "Successor_ID",
    "Relationship_Type",
    "Lag_Days",
    "Snapshot_At"
  ],
  "Baseline_Approvals": [
    "Baseline_Approval_ID",
    "Baseline_ID",
    "Action",
    "Actor_User_ID",
    "Action_At",
    "Comments"
  ],
  "Modules": [
    "Module_ID",
    "Project_ID",
    "Module_Name",
    "Sequence_No",
    "Weight",
    "Status"
  ],
  "Activities": [
    "Activity_ID",
    "Module_ID",
    "Activity_Name",
    "Sequence_No",
    "Weight",
    "Status"
  ],
  "Tasks": [
    "Task_ID",
    "Activity_ID",
    "Task_Name",
    "Sequence_No",
    "Owner_User_ID",
    "Planned_Start",
    "Planned_Finish",
    "Actual_Start",
    "Actual_Finish",
    "Weight",
    "Status"
  ],
  "Sub_Tasks": [
    "Sub_Task_ID",
    "Task_ID",
    "Sub_Task_Name",
    "Sequence_No",
    "Owner_User_ID",
    "Planned_Start",
    "Planned_Finish",
    "Actual_Start",
    "Actual_Finish",
    "Weight",
    "Status"
  ],
  "Dependencies": [
    "Dependency_ID",
    "Project_ID",
    "Predecessor_Type",
    "Predecessor_ID",
    "Successor_Type",
    "Successor_ID",
    "Relationship_Type",
    "Lag_Days",
    "Status"
  ],
  "Progress_Method_Catalog": [
    "Method_Code",
    "Method_Name",
    "Method_Category",
    "Formula_Version",
    "Required_Inputs",
    "Description",
    "Is_Active"
  ],
  "Progress_Method_Assignments": [
    "Assignment_ID",
    "Project_ID",
    "Target_Type",
    "Target_ID",
    "Assignment_Scope",
    "Method_Code",
    "Formula_Version",
    "Weight_Basis",
    "Effective_From",
    "Effective_To",
    "Configuration_Version",
    "Status",
    "Configured_By",
    "Configured_At",
    "Change_Reason"
  ],
  "Progress_Observations": [
    "Observation_ID",
    "Project_ID",
    "Entity_Type",
    "Entity_ID",
    "Reporting_Date",
    "Observation_Status",
    "Manual_Percentage",
    "Planned_Quantity",
    "Completed_Quantity",
    "Quantity_Unit",
    "Actual_Start_Date",
    "Actual_Finish_Date",
    "Evidence_Reference",
    "Entered_By",
    "Entered_At",
    "Reviewed_By",
    "Reviewed_At",
    "Supersedes_Observation_ID",
    "Note"
  ],
  "Progress_Calculation_History": [
    "Calculation_ID",
    "Project_ID",
    "Entity_Type",
    "Entity_ID",
    "Reporting_Date",
    "Method_Code",
    "Formula_Version",
    "Configuration_Version",
    "Result_Percentage",
    "Calculation_Status",
    "Weight_Basis",
    "Input_Snapshot",
    "Child_Result_Snapshot",
    "Calculated_At",
    "Source_Observation_ID",
    "Explanation"
  ],
  "Feature_Catalog": [
    "Feature_ID",
    "Parent_Feature_ID",
    "Feature_Code",
    "Feature_Name",
    "Navigation_Key",
    "Is_Client_Selectable",
    "Status",
    "Sort_Order"
  ],
  "Action_Catalog": [
    "Action_ID",
    "Action_Code",
    "Action_Name",
    "Is_Sensitive_Action",
    "Status"
  ],
  "Permission_Catalog": [
    "Permission_ID",
    "Feature_ID",
    "Action_ID",
    "Description",
    "Status"
  ],
  "User_Roles": [
    "User_Role_ID",
    "User_ID",
    "Role_ID",
    "Scope_Type",
    "Scope_ID",
    "Status",
    "Assigned_By",
    "Assigned_At",
    "Effective_From",
    "Effective_To"
  ],
  "User_Permission_Overrides": [
    "Override_ID",
    "User_ID",
    "Permission_ID",
    "Scope_Type",
    "Scope_ID",
    "Effect",
    "Status",
    "Effective_From",
    "Effective_To",
    "Reason",
    "Assigned_By",
    "Assigned_At"
  ],
  "Access_Audit": [
    "Access_Event_ID",
    "Target_User_ID",
    "Actor_User_ID",
    "Change_Type",
    "Permission_or_Role_Reference",
    "Scope_Type",
    "Scope_ID",
    "Previous_Value",
    "New_Value",
    "Reason",
    "Event_At",
    "Result"
  ],
  "Project_Documents": [
    "Document_ID",
    "Project_ID",
    "Document_Name",
    "Document_Category",
    "Confidentiality_Class",
    "Client_Visible",
    "Current_Version_ID",
    "Document_Status",
    "Owner_User_ID",
    "Created_By",
    "Created_At",
    "Updated_By",
    "Updated_At",
    "Is_Archived",
    "Archived_By",
    "Archived_At"
  ],
  "Document_Versions": [
    "Document_Version_ID",
    "Document_ID",
    "Revision_No",
    "Drive_File_ID",
    "Original_File_Name",
    "MIME_Type",
    "Size_Bytes",
    "Content_Checksum",
    "Uploaded_By",
    "Uploaded_At",
    "Version_Status",
    "Replaces_Version_ID",
    "Review_Reference"
  ],
  "Document_Access_Events": [
    "Event_ID",
    "Actor_User_ID",
    "Project_ID",
    "Document_ID",
    "Document_Version_ID",
    "Action",
    "Result",
    "Reason_Code",
    "Event_At",
    "Correlation_ID"
  ],
  "Backup_Events": [
    "Backup_Event_ID",
    "Backup_ID",
    "Operation",
    "Source_Reference",
    "Destination_Reference",
    "Initiated_By",
    "Started_At",
    "Completed_At",
    "Status",
    "Verification_Summary",
    "Error_Code"
  ],
  "Operation_Journal": [
    "Operation_ID",
    "Idempotency_Key",
    "Intent_Fingerprint",
    "Operation_Type",
    "Actor_User_ID",
    "Project_ID",
    "Status",
    "Started_At",
    "Updated_At",
    "Completed_At",
    "Attempt_Count",
    "Schema_Version",
    "Error_Code",
    "Recovery_Required"
  ],
  "Operation_Events": [
    "Operation_Event_ID",
    "Operation_ID",
    "Step_Code",
    "Event_Type",
    "Event_At",
    "Outcome",
    "Affected_Record_References",
    "Error_Code",
    "Notes"
  ],
  "Risks": [
    "Risk_ID",
    "Project_ID",
    "Risk_Title",
    "Cause",
    "Event",
    "Effect",
    "Probability",
    "Impact",
    "Risk_Score",
    "Response_Strategy",
    "Owner_User_ID",
    "Response_Due_Date",
    "Status",
    "Created_At",
    "Created_By",
    "Updated_At",
    "Updated_By"
  ],
  "Issues": [
    "Issue_ID",
    "Project_ID",
    "Issue_Title",
    "Description",
    "Priority",
    "Owner_User_ID",
    "Date_Raised",
    "Due_Date",
    "Status",
    "Resolution",
    "Created_At",
    "Created_By",
    "Updated_At",
    "Updated_By"
  ],
  "Deliverables": [
    "Deliverable_ID",
    "Project_ID",
    "Deliverable_Code",
    "Deliverable_Name",
    "Description",
    "Owner_User_ID",
    "Planned_Submission_Date",
    "Forecast_Submission_Date",
    "Actual_Submission_Date",
    "Review_Status",
    "Client_Visible",
    "Created_At",
    "Created_By",
    "Updated_At",
    "Updated_By"
  ],
  "Deliverable_Reviews": [
    "Review_ID",
    "Deliverable_ID",
    "Reviewer_User_ID",
    "Decision",
    "Comments",
    "Reviewed_At",
    "Review_Version"
  ],
  "Change_Requests": [
    "Change_ID",
    "Project_ID",
    "Change_Title",
    "Change_Description",
    "Requested_By",
    "Date_Requested",
    "Schedule_Impact",
    "Cost_Impact",
    "Scope_Impact",
    "Risk_Impact",
    "Decision",
    "Decision_By",
    "Decision_At",
    "Decision_Comments"
  ],
  "Budgets": [
    "Budget_ID",
    "Project_ID",
    "Budget_Version",
    "Currency_Code",
    "Approved_Budget",
    "Status",
    "Approved_By",
    "Approved_At"
  ],
  "Cost_Transactions": [
    "Transaction_ID",
    "Project_ID",
    "Transaction_Date",
    "Cost_Type",
    "Amount",
    "Currency_Code",
    "Description",
    "Source_Reference",
    "Adjustment_Of_Transaction_ID",
    "Adjustment_Status",
    "Approved_By",
    "Approved_At",
    "Entered_By",
    "Entered_At"
  ],
  "Project_Reports": [
    "Report_ID",
    "Project_ID",
    "Reporting_Period_Start",
    "Reporting_Period_End",
    "Prepared_By",
    "Overall_Status",
    "Executive_Summary",
    "Progress_Percent",
    "Schedule_Summary",
    "Cost_Summary",
    "Key_Risks",
    "Decisions_Required",
    "Report_Status",
    "Created_At"
  ]
};

/**
 * Shows what setupDatabase() would do without creating or changing any resource.
 * Safe to run before setupDatabase().
 *
 * @return {Object} A summary of the planned or existing database state.
 */
function previewDatabaseSetup() {
  const properties = PropertiesService.getScriptProperties();
  const databaseId = properties.getProperty(PPCS_DATABASE_ID_PROPERTY);

  if (!databaseId) {
    const preview = {
      status: 'NOT_CREATED',
      schemaVersion: PPCS_SCHEMA_VERSION,
      tableCount: Object.keys(PPCS_TABLE_HEADERS).length,
      physicalColumnCount: _countPpcsColumns_(),
      action: 'Would create one new development spreadsheet, set Anyone with the link — Editor, and initialize its worksheets.',
      intendedSharingAccess: PPCS_DATABASE_SHARING_ACCESS,
      intendedSharingPermission: PPCS_DATABASE_SHARING_PERMISSION,
      sharingWouldChange: true,
      sharingChanged: false,
      deploymentCreated: false
    };
    Logger.log(JSON.stringify(preview, null, 2));
    return preview;
  }

  const spreadsheet = _openPpcsDatabase_(databaseId);
  const inspection = _inspectPpcsDatabase_(spreadsheet);
  const sharing = _inspectPpcsDatabaseSharing_(spreadsheet);
  const preview = {
    status: 'EXISTING_DATABASE_FOUND',
    spreadsheetName: spreadsheet.getName(),
    spreadsheetUrl: spreadsheet.getUrl(),
    schemaVersion: properties.getProperty(PPCS_SCHEMA_VERSION_PROPERTY) || 'unknown',
    ...inspection,
    ...sharing,
    action: 'Would ensure the development database uses Anyone with the link — Editor, then add only missing expected worksheets. Existing rows and unexpected tabs would be preserved.',
    sharingWouldChange: !sharing.sharingMatchesTarget,
    sharingChanged: false,
    deploymentCreated: false
  };
  Logger.log(JSON.stringify(preview, null, 2));
  return preview;
}

/**
 * Creates or safely resumes the PPCS development database.
 *
 * First run: creates a new spreadsheet and all 44 expected worksheets.
 * Later runs: verifies existing headers and adds only missing worksheets.
 * Existing data rows are never cleared or overwritten.
 *
 * Run this function manually only after reviewing previewDatabaseSetup().
 *
 * @return {Object} Setup result including the new/existing spreadsheet URL.
 */
function setupDatabase() {
  const properties = PropertiesService.getScriptProperties();
  let databaseId = properties.getProperty(PPCS_DATABASE_ID_PROPERTY);
  let spreadsheet;

  if (databaseId) {
    spreadsheet = _openPpcsDatabase_(databaseId);
  } else {
    spreadsheet = SpreadsheetApp.create(PPCS_DATABASE_TITLE);
    databaseId = spreadsheet.getId();

    // Mark the newly created file before storing its ID. This prevents a
    // same-named but unrelated workbook from being accepted on a later run.
    try {
      DriveApp.getFileById(databaseId)
        .setDescription(PPCS_DATABASE_DESCRIPTION_MARKER);
    } catch (error) {
      throw new Error(
        'The development spreadsheet was created, but its PPCS setup marker ' +
        'could not be saved. No sharing permission or worksheet setup was changed. ' +
        'Spreadsheet ID: ' + databaseId + '. Technical detail: ' + error.message
      );
    }

    // Save the ID so an interrupted setup can be resumed safely.
    properties.setProperty(PPCS_DATABASE_ID_PROPERTY, databaseId);
    properties.setProperty(PPCS_SCHEMA_VERSION_PROPERTY, PPCS_SCHEMA_VERSION);
  }

  // Apply the approved link-sharing setting only to the explicitly named
  // development database. A sharing-policy restriction causes setup to stop.
  const sharing = _ensurePpcsDatabaseSharing_(spreadsheet);

  const result = _initializePpcsWorksheets_(spreadsheet);
  properties.setProperty(PPCS_SCHEMA_VERSION_PROPERTY, PPCS_SCHEMA_VERSION);

  const response = {
    status: 'SCHEMA_INITIALIZED',
    spreadsheetName: spreadsheet.getName(),
    spreadsheetUrl: spreadsheet.getUrl(),
    schemaVersion: PPCS_SCHEMA_VERSION,
    tableCount: Object.keys(PPCS_TABLE_HEADERS).length,
    physicalColumnCount: _countPpcsColumns_(),
    createdWorksheets: result.createdWorksheets,
    verifiedWorksheets: result.verifiedWorksheets,
    unexpectedWorksheetsPreserved: result.unexpectedWorksheets,
    sharingAccess: sharing.sharingAccess,
    sharingPermission: sharing.sharingPermission,
    sharingChanged: sharing.sharingChanged,
    sharingConfigured: sharing.sharingMatchesTarget,
    deploymentCreated: false,
    dataRowsCleared: 0
  };

  Logger.log(JSON.stringify(response, null, 2));
  return response;
}

/**
 * Checks all expected worksheet names and headers without modifying the workbook.
 *
 * @return {Object} Verification report.
 */
function verifyDatabaseSchema() {
  const databaseId = PropertiesService.getScriptProperties()
    .getProperty(PPCS_DATABASE_ID_PROPERTY);

  if (!databaseId) {
    throw new Error('PPCS database has not been created. Run previewDatabaseSetup() first.');
  }

  const spreadsheet = _openPpcsDatabase_(databaseId);
  const report = _inspectPpcsDatabase_(spreadsheet);
  const sharing = _inspectPpcsDatabaseSharing_(spreadsheet);
  report.sharingAccess = sharing.sharingAccess;
  report.sharingPermission = sharing.sharingPermission;
  report.sharingMatchesTarget = sharing.sharingMatchesTarget;
  report.spreadsheetName = spreadsheet.getName();
  report.spreadsheetUrl = spreadsheet.getUrl();
  report.schemaVersion = PropertiesService.getScriptProperties()
    .getProperty(PPCS_SCHEMA_VERSION_PROPERTY) || 'unknown';

  Logger.log(JSON.stringify(report, null, 2));
  return report;
}

/**
 * Opens the workbook ID stored in Script Properties.
 * No fallback workbook is silently created if the stored ID is invalid.
 *
 * @param {string} databaseId
 * @return {GoogleAppsScript.Spreadsheet.Spreadsheet}
 * @private
 */
function _openPpcsDatabase_(databaseId) {
  let spreadsheet;
  try {
    spreadsheet = SpreadsheetApp.openById(databaseId);
  } catch (error) {
    throw new Error(
      'The PPCS database ID is stored in Script Properties but the spreadsheet could not be opened. ' +
      'No replacement workbook was created. Check the stored ID and your Google account access. ' +
      'Technical detail: ' + error.message
    );
  }

  // Verify ownership marker before reading schema data from the workbook.
  _assertPpcsDevelopmentDatabase_(spreadsheet);
  return spreadsheet;
}

/**
 * Confirms that a workbook is the development database created by this
 * initializer, using its exact title and Drive description marker.
 * This is an accidental-wrong-file guard, not a security boundary.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @return {GoogleAppsScript.Drive.File}
 * @private
 */
function _assertPpcsDevelopmentDatabase_(spreadsheet) {
  if (spreadsheet.getName() !== PPCS_DATABASE_TITLE) {
    throw new Error(
      'Database operation refused: expected the development workbook named "' +
      PPCS_DATABASE_TITLE + '" but found "' + spreadsheet.getName() +
      '". No sharing permission was changed.'
    );
  }

  const file = DriveApp.getFileById(spreadsheet.getId());
  if (file.getDescription() !== PPCS_DATABASE_DESCRIPTION_MARKER) {
    throw new Error(
      'Database operation refused: the workbook does not contain the PPCS ' +
      'development setup marker. This initializer will not manage an unrelated ' +
      'or production spreadsheet. No sharing permission was changed.'
    );
  }

  return file;
}

/**
 * Reads the current sharing configuration without changing it.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @return {Object}
 * @private
 */
function _inspectPpcsDatabaseSharing_(spreadsheet) {
  const file = _assertPpcsDevelopmentDatabase_(spreadsheet);
  const access = file.getSharingAccess();
  const permission = file.getSharingPermission();
  const sharingMatchesTarget =
    access === DriveApp.Access.ANYONE_WITH_LINK &&
    permission === DriveApp.Permission.EDIT;

  return {
    sharingAccess: String(access),
    sharingPermission: String(permission),
    sharingMatchesTarget: sharingMatchesTarget,
    linkEditorTarget: true
  };
}

/**
 * Ensures the approved Anyone with the link — Editor permission on the
 * development database and verifies the resulting setting.
 *
 * This does not change permissions on any other spreadsheet or Drive file.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @return {Object}
 * @private
 */
function _ensurePpcsDatabaseSharing_(spreadsheet) {
  const before = _inspectPpcsDatabaseSharing_(spreadsheet);
  const file = _assertPpcsDevelopmentDatabase_(spreadsheet);
  let sharingChanged = false;

  if (!before.sharingMatchesTarget) {
    try {
      file.setSharing(
        DriveApp.Access.ANYONE_WITH_LINK,
        DriveApp.Permission.EDIT
      );
      sharingChanged = true;
    } catch (error) {
      throw new Error(
        'Could not configure the development database as Anyone with the link — Editor. ' +
        'Google Drive or an organization administrator may block link sharing. ' +
        'No schema initialization was performed after this sharing failure. ' +
        'Technical detail: ' + error.message
      );
    }
  }

  const after = _inspectPpcsDatabaseSharing_(spreadsheet);
  if (!after.sharingMatchesTarget) {
    throw new Error(
      'Google Drive did not confirm the required Anyone with the link — Editor setting. ' +
      'Schema initialization stopped. Check Drive sharing restrictions.'
    );
  }

  return {
    sharingAccess: after.sharingAccess,
    sharingPermission: after.sharingPermission,
    sharingChanged: sharingChanged,
    sharingMatchesTarget: after.sharingMatchesTarget
  };
}

/**
 * Creates missing expected worksheets and validates existing ones.
 * It never deletes or clears an existing worksheet or data row.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @return {Object}
 * @private
 */
function _initializePpcsWorksheets_(spreadsheet) {
  const createdWorksheets = [];
  const verifiedWorksheets = [];
  const expectedNames = Object.keys(PPCS_TABLE_HEADERS);

  expectedNames.forEach(function(tableName) {
    const headers = PPCS_TABLE_HEADERS[tableName];
    let sheet = spreadsheet.getSheetByName(tableName);
    let worksheetCreated = false;

    if (!sheet && tableName === 'Users') {
      const blankDefaultSheet = spreadsheet.getSheets().find(function(candidate) {
        return candidate.getName() === 'Sheet1' &&
          candidate.getLastRow() === 0 &&
          candidate.getLastColumn() === 0;
      });
      if (blankDefaultSheet) {
        blankDefaultSheet.setName(tableName);
        sheet = blankDefaultSheet;
        worksheetCreated = true;
      }
    }

    if (!sheet) {
      sheet = spreadsheet.insertSheet(tableName);
      worksheetCreated = true;
    }

    const headerWritten = _ensurePpcsHeader_(sheet, headers, tableName);

    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, headers.length, 160);
    sheet.setRowHeight(1, 34);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setWrap(true)
      .setVerticalAlignment('middle');

    if (worksheetCreated || headerWritten) {
      createdWorksheets.push(tableName);
    } else {
      verifiedWorksheets.push(tableName);
    }
  });

  const unexpectedWorksheets = spreadsheet.getSheets()
    .map(function(sheet) { return sheet.getName(); })
    .filter(function(name) { return expectedNames.indexOf(name) === -1; });

  return {
    createdWorksheets: createdWorksheets,
    verifiedWorksheets: verifiedWorksheets,
    unexpectedWorksheets: unexpectedWorksheets
  };
}

/**
 * Writes a header only to a genuinely blank worksheet.
 * Existing non-empty worksheets must already have exact headers.
 *
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet
 * @param {string[]} expectedHeaders
 * @param {string} tableName
 * @private
 */
function _ensurePpcsHeader_(sheet, expectedHeaders, tableName) {
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();

  if (lastRow === 0 && lastColumn === 0) {
    sheet.getRange(1, 1, 1, expectedHeaders.length).setValues([expectedHeaders]);
    return true;
  }

  if (lastColumn > expectedHeaders.length) {
    throw new Error(
      'Schema mismatch in worksheet "' + tableName + '": found ' + lastColumn +
      ' populated columns but expected ' + expectedHeaders.length +
      '. No cells were cleared or overwritten.'
    );
  }

  const actualHeaders = sheet.getRange(1, 1, 1, expectedHeaders.length)
    .getDisplayValues()[0];

  const mismatchIndex = expectedHeaders.findIndex(function(expected, index) {
    return actualHeaders[index] !== expected;
  });

  if (mismatchIndex !== -1) {
    throw new Error(
      'Schema mismatch in worksheet "' + tableName + '" at column ' +
      (mismatchIndex + 1) + ': expected "' + expectedHeaders[mismatchIndex] +
      '" but found "' + (actualHeaders[mismatchIndex] || '[blank]') +
      '". Setup stopped without changing existing data.'
    );
  }

  return false;
}

/**
 * Inspects expected worksheet names and headers without writing.
 *
 * @param {GoogleAppsScript.Spreadsheet.Spreadsheet} spreadsheet
 * @return {Object}
 * @private
 */
function _inspectPpcsDatabase_(spreadsheet) {
  const missingWorksheets = [];
  const mismatchedWorksheets = [];
  const verifiedWorksheets = [];
  const expectedNames = Object.keys(PPCS_TABLE_HEADERS);

  expectedNames.forEach(function(tableName) {
    const sheet = spreadsheet.getSheetByName(tableName);
    if (!sheet) {
      missingWorksheets.push(tableName);
      return;
    }

    const expectedHeaders = PPCS_TABLE_HEADERS[tableName];
    const actualHeaders = sheet.getRange(1, 1, 1, expectedHeaders.length)
      .getDisplayValues()[0];
    const mismatchIndex = expectedHeaders.findIndex(function(expected, index) {
      return actualHeaders[index] !== expected;
    });

    if (mismatchIndex !== -1 || sheet.getLastColumn() > expectedHeaders.length) {
      mismatchedWorksheets.push({
        table: tableName,
        firstMismatchColumn: mismatchIndex === -1 ? null : mismatchIndex + 1,
        expected: mismatchIndex === -1 ? null : expectedHeaders[mismatchIndex],
        actual: mismatchIndex === -1 ? null : (actualHeaders[mismatchIndex] || '[blank]'),
        actualLastColumn: sheet.getLastColumn(),
        expectedColumnCount: expectedHeaders.length
      });
    } else {
      verifiedWorksheets.push(tableName);
    }
  });

  const unexpectedWorksheets = spreadsheet.getSheets()
    .map(function(sheet) { return sheet.getName(); })
    .filter(function(name) { return expectedNames.indexOf(name) === -1; });

  return {
    expectedTableCount: expectedNames.length,
    verifiedWorksheetCount: verifiedWorksheets.length,
    missingWorksheets: missingWorksheets,
    mismatchedWorksheets: mismatchedWorksheets,
    unexpectedWorksheets: unexpectedWorksheets,
    schemaValid: missingWorksheets.length === 0 && mismatchedWorksheets.length === 0
  };
}

/**
 * Counts the expected physical columns from the canonical header object.
 * @return {number}
 * @private
 */
function _countPpcsColumns_() {
  return Object.keys(PPCS_TABLE_HEADERS).reduce(function(total, tableName) {
    return total + PPCS_TABLE_HEADERS[tableName].length;
  }, 0);
}
