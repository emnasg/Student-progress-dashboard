class CourseStudent {
    constructor(enrollment_id, org_defined_id, course_offering_code, calculated_final_grade) {
        this.enrollment_id = enrollment_id;
        this.org_defined_id = org_defined_id;
        this.course_offering_code = course_offering_code;
        this.calculated_final_grade = calculated_final_grade;
    }

    isValid() {
        return (
          typeof this.enrollment_id === 'number' &&
          typeof this.org_defined_id === 'number' &&
          typeof this.course_offering_code === 'string' &&
          typeof this.calculated_final_grade === 'number'
        );
      }
}