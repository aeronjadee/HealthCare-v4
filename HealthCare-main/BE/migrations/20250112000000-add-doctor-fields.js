"use strict";

/**
 * Migration: Add profession and yearsOfExperience fields to Users table
 * 
 * This migration adds:
 * - profession: String field for doctor's profession/specialization
 * - yearsOfExperience: Integer field for years of experience
 * 
 * These fields are optional and only relevant for doctors
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("Users", "profession", {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: null,
    });

    await queryInterface.addColumn("Users", "yearsOfExperience", {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: null,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("Users", "profession");
    await queryInterface.removeColumn("Users", "yearsOfExperience");
  },
};

