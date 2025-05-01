class GradeItem {
    constructor(data) {
      this.user_id = data.user_id;
      this.item_name = data.item_name;
      this.points = data.points;
      this.max_points = data.max_points;
      this.item_weight = data.item_weight;
      this.category_id = data.category_id;
      this.enrollment_id = data.enrollment_id;
  
      this.errors = [];
    }
  
    validate() {
      if (!this.user_id || typeof this.user_id !== 'string') {
        this.errors.push('Invalid or missing user_id');
      }
      if (!this.item_name) {
        this.errors.push('Item name is required');
      }
      if (!this.points || typeof this.points !== 'number' || isNaN(this.points)) {
        this.errors.push('Invalid or missing points field');
      }
      if (!this.max_points || typeof this.max_points !== 'number' || isNaN(this.max_points)) {
        this.errors.push('Invalid or missing max_points field');
      }
      if (!this.item_weight || typeof this.item_weight !== 'number' || isNaN(this.item_weight)) {
        this.errors.push('Invalid or missing item_weight field');
      }    
      if (!this.category_id || !Number.isInteger(this.category_id)) {
        this.errors.push('Invalid or missing category_id');
      }              
      if (!this.enrollment_id || !Number.isInteger(this.enrollment_id)) {
        this.errors.push('Invalid or missing enrollment_id');
      }
  
      return this.errors.length === 0;
    }  
 
    getData() {
      return {
        user_id: this.user_id,
        item_name: this.item_name,
        points: this.points,
        max_points: this.max_points,
        item_weight: this.item_weight,
        category_id: this.category_id,
        enrollment_id: this.enrollment_id
      };
    }
  
  }
  
  module.exports = GradeItem;
  