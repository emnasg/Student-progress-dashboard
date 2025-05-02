class AttendanceItem {
    constructor(attendance_id, session_name, enrollment_id, attendance_status_id, date_added) {
        this.attendance_id = attendance_id;
        this.session_name = session_name;
        this.enrollment_id = enrollment_id;
        this.attendance_status_id = attendance_status_id;
        this.date_added = date_added;
    }

    isValid() {
        return (
          typeof this.attendance_id === 'number' &&
          typeof this.session_name === 'string' &&
          typeof this.enrollment_id === 'number' &&
          typeof this.attendance_status_id === 'number' &&
          this.date_added instanceof Date
        );
      }
}