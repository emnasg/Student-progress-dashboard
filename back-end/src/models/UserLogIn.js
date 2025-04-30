// Create models/User.js to represent the user schema.
// Include: user_id, first_name, last_name, email, password, admin.
// Add optional logic for password hashing and role-based flag validation.

// const bcrypt = require('bcrypt');

class UserDTO {
  constructor(data) {
    this.user_id = data.user_id;
    this.first_name = data.first_name;
    this.last_name = data.last_name;
    this.email = data.email;
    this.password = data.password;
    this.admin = data.admin ?? false; // default to false if not provided

    this.errors = [];
  }

  validate() {
    if (!this.user_id || typeof this.user_id !== 'string') {
      this.errors.push('Invalid or missing user_id');
    }
    if (!this.first_name) {
      this.errors.push('First name is required');
    }
    if (!this.last_name) {
      this.errors.push('Last name is required');
    }
    if (!this.email || !this.email.includes('@')) {
      this.errors.push('Valid email is required');
    }
    if (!this.password || this.password.length < 6) {
      this.errors.push('Password must be at least 6 characters');
    }
    if (typeof this.admin !== 'boolean') {
      this.errors.push('Admin flag must be a boolean');
    }

    return this.errors.length === 0;
  }

  //we can skip this part and add this in the service later so that 
  // 
  // we do not have to use the npm package in the models
  // async hashPassword() {
  //   if (this.password) {
  //     this.password = await bcrypt.hash(this.password, 10);
  //   }
  // }

  getData() {
    return {
      user_id: this.user_id,
      first_name: this.first_name,
      last_name: this.last_name,
      email: this.email,
      password: this.password,
      admin: this.admin,
    };
  }

  isAdmin() {
    return this.admin === true;
  }

}

module.exports = UserDTO;
