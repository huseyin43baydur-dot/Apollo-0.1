const { run, get, all } = require('../../config/database');
const { v4: uuidv4 } = require('uuid');

const UserModel = {
  findById: async (id) => {
    return get('SELECT id, name, email, age, avatar, created_at FROM users WHERE id = ?', [id]);
  },

  findByEmail: async (email) => {
    return get('SELECT * FROM users WHERE email = ?', [email]);
  },

  create: async ({ name, email, password, age = null, avatar = null }) => {
    const id = uuidv4();
    await run(
      'INSERT INTO users (id, name, email, password, age, avatar) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, email, password, age, avatar ? JSON.stringify(avatar) : null]
    );
    return UserModel.findById(id);
  },

  update: async (id, fields) => {
    const allowed = ['name', 'age', 'avatar'];
    const updates = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key} = ?`);
        values.push(key === 'avatar' ? JSON.stringify(fields[key]) : fields[key]);
      }
    }

    if (updates.length === 0) return UserModel.findById(id);

    updates.push("updated_at = datetime('now')");
    values.push(id);

    await run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    return UserModel.findById(id);
  },

  delete: async (id) => {
    return run('DELETE FROM users WHERE id = ?', [id]);
  },
};

module.exports = UserModel;
