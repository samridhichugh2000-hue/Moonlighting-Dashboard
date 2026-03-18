// Row converters for LibSQL → typed objects

export function toRun(row: Record<string, any>) {
  return {
    id: row.id as string,
    runId: row.run_id as string,
    triggeredBy: row.triggered_by as string,
    triggeredAt: Number(row.triggered_at),
    status: row.status as string,
    totalEmployees: Number(row.total_employees),
    checkedCount: Number(row.checked_count),
    violationCount: Number(row.violation_count),
    skippedCount: Number(row.skipped_count),
    completedAt: row.completed_at != null ? Number(row.completed_at) : undefined,
    durationMs: row.duration_ms != null ? Number(row.duration_ms) : undefined,
    notes: row.notes != null ? (row.notes as string) : undefined,
  };
}

export function toCheck(row: Record<string, any>) {
  return {
    id: row.id as string,
    runId: row.run_id as string,
    rmsEmployeeId: row.rms_employee_id as string,
    employeeName: row.employee_name as string,
    department: row.department as string,
    linkedInUrl: row.linked_in_url != null ? (row.linked_in_url as string) : undefined,
    status: row.status as string,
    employerCorrect: row.employer_correct != null ? Boolean(Number(row.employer_correct)) : undefined,
    promotionFound: row.promotion_found != null ? Boolean(Number(row.promotion_found)) : undefined,
    jobSeekingFound: row.job_seeking_found != null ? Boolean(Number(row.job_seeking_found)) : undefined,
    violationType: row.violation_type != null ? (row.violation_type as string) : undefined,
    violationDetails: row.violation_details != null ? (row.violation_details as string) : undefined,
    resolvedBy: row.resolved_by != null ? (row.resolved_by as string) : undefined,
    resolvedAt: row.resolved_at != null ? Number(row.resolved_at) : undefined,
    resolution: row.resolution != null ? (row.resolution as string) : undefined,
    resolutionNote: row.resolution_note != null ? (row.resolution_note as string) : undefined,
    checkedAt: row.checked_at != null ? Number(row.checked_at) : undefined,
  };
}

export function toEmployee(row: Record<string, any>) {
  return {
    id: row.id as string,
    rmsEmployeeId: row.rms_employee_id as string,
    name: row.name as string,
    email: row.email as string,
    perEmail: row.per_email != null ? (row.per_email as string) : undefined,
    phone: row.phone != null ? (row.phone as string) : undefined,
    department: row.department as string,
    designation: row.designation as string,
    reportingManager: row.reporting_manager != null ? (row.reporting_manager as string) : undefined,
    managerEmail: row.manager_email != null ? (row.manager_email as string) : undefined,
    dateOfJoining: row.date_of_joining != null ? (row.date_of_joining as string) : undefined,
    pipStartDate: row.pip_start_date != null ? (row.pip_start_date as string) : undefined,
    pipEndDate: row.pip_end_date != null ? (row.pip_end_date as string) : undefined,
    pipIsActive: row.pip_is_active != null ? (row.pip_is_active as string) : undefined,
    utilizationData: row.utilization_data != null
      ? JSON.parse(row.utilization_data as string) as Record<string, number>
      : undefined,
    linkedInUrl: row.linked_in_url != null ? (row.linked_in_url as string) : undefined,
    linkedInStatus: row.linkedin_status as string,
    lastCheckedAt: row.last_checked_at != null ? Number(row.last_checked_at) : undefined,
    lastCheckResult: row.last_check_result != null ? (row.last_check_result as string) : undefined,
    syncedAt: Number(row.synced_at),
    isActive: Boolean(Number(row.is_active)),
  };
}

export function toSettings(row: Record<string, any>) {
  return {
    id: row.id as string,
    rmsBaseUrl: row.rms_base_url != null ? (row.rms_base_url as string) : undefined,
    rmsAuthMethod: (row.rms_auth_method as string | undefined) ?? "none",
    rmsApiToken: row.rms_api_token != null ? (row.rms_api_token as string) : undefined,
    checkEmployer: Boolean(Number(row.check_employer)),
    checkPromotion: Boolean(Number(row.check_promotion)),
    checkJobSeeking: Boolean(Number(row.check_job_seeking)),
    promotionKeywords: JSON.parse(row.promotion_keywords as string),
    jobSeekingKeywords: JSON.parse(row.job_seeking_keywords as string),
    emailRecipients: JSON.parse(row.email_recipients as string),
    emailOnViolation: Boolean(Number(row.email_on_violation)),
    emailFinalReport: Boolean(Number(row.email_final_report)),
    scheduleEnabled: Boolean(Number(row.schedule_enabled)),
    scheduleCron: row.schedule_cron as string,
    adminUserIds: JSON.parse(row.admin_user_ids as string),
    updatedAt: Number(row.updated_at),
    updatedBy: row.updated_by != null ? (row.updated_by as string) : undefined,
  };
}
