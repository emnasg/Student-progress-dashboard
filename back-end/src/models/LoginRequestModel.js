class LoginRequestModel {
    constructor({ email, password }) {
      this.email = email;
      this.password = password;
    }
  
    isValid() {
      return (
        typeof this.email === 'string' &&
        this.email.includes('@') &&
        typeof this.password === 'string' &&
        this.password.length > 0
      );
    }
  }
  
  module.exports = LoginRequestModel;