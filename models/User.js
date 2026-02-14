const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        len: [3, 50],
        isAlphanumeric: true
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    role: {
      type: DataTypes.STRING(20),
      defaultValue: 'user',
      validate: {
        isIn: [['user', 'admin', 'superadmin']]
      }
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    kirimchat_webhook_url: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        isUrl: true
      }
    },
    crm_webhook_url: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        isUrl: true
      }
    },
    kirimchat_bearer_token: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    webhook_secret: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'users',
    timestamps: true,
    underscored: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password_hash && !user.password_hash.startsWith('$2')) {
          const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
          user.password_hash = await bcrypt.hash(user.password_hash, saltRounds);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password_hash') && !user.password_hash.startsWith('$2')) {
          const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
          user.password_hash = await bcrypt.hash(user.password_hash, saltRounds);
        }
      }
    }
  });

  User.prototype.validatePassword = async function(password) {
    return bcrypt.compare(password, this.password_hash);
  };

  User.prototype.toJSON = function() {
    const values = Object.assign({}, this.get());
    delete values.password_hash;
    return values;
  };

  User.associate = function(models) {
    User.hasMany(models.Contact, {
      foreignKey: 'user_id',
      as: 'contacts',
      onDelete: 'CASCADE'
    });
    
    User.hasMany(models.Message, {
      foreignKey: 'user_id',
      as: 'messages',
      onDelete: 'CASCADE'
    });
    
    User.hasMany(models.WebhookEvent, {
      foreignKey: 'user_id',
      as: 'webhook_events',
      onDelete: 'CASCADE'
    });
  };

  return User;
};