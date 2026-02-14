const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const WebhookEvent = sequelize.define('WebhookEvent', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    event_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    payload: {
      type: DataTypes.JSONB,
      allowNull: false
    },
    processed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    error_message: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'webhook_events',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['event_type']
      },
      {
        fields: ['processed']
      },
      {
        fields: ['created_at']
      }
    ]
  });

  WebhookEvent.associate = function(models) {
    WebhookEvent.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
  };

  return WebhookEvent;
};