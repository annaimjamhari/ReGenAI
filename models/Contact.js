const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const Contact = sequelize.define('Contact', {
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
    customer_id: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    phone_number: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: {
        is: /^[\d\s\-\+\(\)]+$/
      }
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    last_message_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'contacts',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id', 'customer_id']
      },
      {
        fields: ['user_id', 'phone_number']
      },
      {
        fields: ['last_message_at']
      }
    ]
  });

  Contact.associate = function(models) {
    Contact.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    
    Contact.hasMany(models.Message, {
      foreignKey: 'contact_id',
      as: 'messages',
      onDelete: 'CASCADE'
    });
  };

  return Contact;
};