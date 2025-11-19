const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { User } = require('./src/Models');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/pmo-database';

async function createTestUser() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado ao MongoDB');

    const existingUser = await User.findOne({ username: 'testuser' });
    if (existingUser) {
      console.log('⚠️ Usuário de teste já existe!');
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash('testpassword', 10);

    const testUser = new User({
      username: 'testuser',
      email: 'testuser@test.com',
      name: 'Test User',
      passwordHash: passwordHash,
      role: 'manager',
    });

    await testUser.save();
    console.log('✅ Usuário de teste criado com sucesso!');
    console.log('Username: testuser');
    console.log('Password: testpassword');
    console.log('Role: manager');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar usuário de teste:', error);
    process.exit(1);
  }
}

createTestUser();
