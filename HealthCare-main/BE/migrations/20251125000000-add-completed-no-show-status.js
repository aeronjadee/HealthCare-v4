"use strict";

/**
 * Migration: add "completed" and "no-show" to Appointments.status enum.
 *
 * Postgres does not allow removing enum values easily, so the down migration
 * simply documents that the values cannot be removed safely without recreating
 * the enum type and is therefore a no-op.
 */

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      `ALTER TYPE "enum_Appointments_status" ADD VALUE IF NOT EXISTS 'completed';`
    );
    await queryInterface.sequelize.query(
      `ALTER TYPE "enum_Appointments_status" ADD VALUE IF NOT EXISTS 'no-show';`
    );
  },

  async down() {
    // No safe way to remove enum values in PostgreSQL.
  },
};

