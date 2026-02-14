const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const Message = sequelize.define('Message', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    contact_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'contacts',
        key: 'id'
      }
    },
    message_id: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    direction: {
      type: DataTypes.STRING(10),
      allowNull: false,
      validate: {
        isIn: [['inbound', 'outbound']]
      }
    },
    message_type: {
      type: DataTypes.STRING(20),
      defaultValue: 'text',
      validate: {
        isIn: [['text', 'image', 'audio', 'video', 'document', 'location']]
      }
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    channel: {
      type: DataTypes.STRING(20),
      defaultValue: 'whatsapp',
      validate: {
        isIn: [['whatsapp', 'sms', 'telegram']]
      }
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false
    },
    event_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    event_id: {
      type: DataTypes.STRING(100),
      allowNull: false
    }
  }, {
    tableName: 'messages',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'message_id']
      },
      {
        fields: ['user_id', 'contact_id', 'timestamp']
      },
      {
        fields: ['direction']
      },
      {
        fields: ['timestamp']
      }
    ]
  });

  Message.associate = function(models) {
    Message.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    
    Message.belongsTo(models.Contact, {
      foreignKey: 'contact_id',
      as: 'contact'
    });
  };

  return Message;
};