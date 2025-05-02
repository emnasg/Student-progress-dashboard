class CourseOfferingDTO {
    constructor({ course_offering_code, course_code, course_name, archived = false, user_id }) {
        this.course_offering_code = course_offering_code;
        this.course_code = course_code;
        this.course_name = course_name;
        this.archived = archived === 1 || archived === true;
        this.user_id = user_id;
    }

    isValid() {
        return (
            typeof this.course_offering_code === 'string' &&
            this.course_offering_code.trim().length > 0 &&
            typeof this.course_code === 'string' &&
            this.course_code.trim().length > 0 &&
            typeof this.course_name === 'string' &&
            this.course_name.trim().length > 0 &&
            (typeof this.archived === 'boolean') &&
            typeof this.user_id === 'number' &&
            Number.isInteger(this.user_id)
        );
    }

    toJSON() {
        return {
            course_offering_code: this.course_offering_code,
            course_code: this.course_code,
            course_name: this.course_name,
            archived: this.archived ? 1 : 0,
            user_id: this.user_id,
        }
    }
}