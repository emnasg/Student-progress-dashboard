class AttendanceStatus {
    constructor(data) {
        this.attendance_status_id = data.attendance_status_id;
        this.status_code = data.status_code;
        this.date_added = new Date(data.date_added);

        this.errors = [];
    }

    validate() {
        if (!this.attendance_status_id || !Number.isInteger(this.attendance_status_id)) {
            this.errors.push('Invalid or missing attendance_status_id');
        }
        if (!this.status_code || typeof this.status_code !== 'string') {
            this.errors.push('Invalid or missing status_code');
        }
        if (!(this.date_added instanceof Date) || isNaN(this.date_added.getTime())) {
            this.errors.push('Invalid or missing date_added');
        }

        return this.errors.length === 0;
    }

    getData() {
        return {
            attendance_status_id: this.attendance_status_id,
            status_code: this.status_code,
            date_added: this.date_added
        };
    }

}

module.exports = AttendanceStatus;
