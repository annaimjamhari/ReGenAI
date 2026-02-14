'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add kirimchat_bearer_token column to users table
    await queryInterface.addColumn('users', 'kirimchat_bearer_token', {
      type: Sequelize.TEXT,
      allowNull: true
    });

    // Add webhook_secret column to users table
    await queryInterface.addColumn('users', 'webhook_secret', {
      type: Sequelize.TEXT,
      allowNull: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove kirimchat_bearer_token column from users table
    await queryInterface.removeColumn('users', 'kirimchat_bearer_token');
    
    // Remove webhook_secret column from users table
    await queryInterface.removeColumn('users', 'webhook_secret');
  }
};