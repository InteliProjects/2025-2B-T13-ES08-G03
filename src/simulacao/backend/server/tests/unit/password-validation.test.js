const { User, createUserValidation } = require('../../src/Models/User');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');

jest.setTimeout(30000);

describe('Validação de Senhas - Testes Unitários', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });
  describe('PWD-01: Senha deve atender requisitos mínimos', () => {
    test('Deve aceitar senha válida com todos os requisitos', () => {
      const validPassword = 'TestPassword123!';
      const { error } = createUserValidation.validate({
        username: 'testuser',
        email: 'test@test.com',
        name: 'Test User',
        password: validPassword,
        role: 'guest'
      });

      expect(error).toBeUndefined();
    });

    test('Deve rejeitar senha muito curta (< 8 caracteres)', () => {
      const { error } = createUserValidation.validate({
        username: 'testuser',
        email: 'test@test.com',
        name: 'Test User',
        password: 'Short1!',
        role: 'guest'
      });

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('8 caracteres');
    });

    test('Deve rejeitar senha sem maiúscula', () => {
      const { error } = createUserValidation.validate({
        username: 'testuser',
        email: 'test@test.com',
        name: 'Test User',
        password: 'testpassword123!',
        role: 'guest'
      });

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('maiúscula');
    });

    test('Deve rejeitar senha sem minúscula', () => {
      const { error } = createUserValidation.validate({
        username: 'testuser',
        email: 'test@test.com',
        name: 'Test User',
        password: 'TESTPASSWORD123!',
        role: 'guest'
      });

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('minúscula');
    });

    test('Deve rejeitar senha sem número', () => {
      const { error } = createUserValidation.validate({
        username: 'testuser',
        email: 'test@test.com',
        name: 'Test User',
        password: 'TestPassword!',
        role: 'guest'
      });

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('número');
    });

    test('Deve rejeitar senha sem caractere especial', () => {
      const { error } = createUserValidation.validate({
        username: 'testuser',
        email: 'test@test.com',
        name: 'Test User',
        password: 'TestPassword123',
        role: 'guest'
      });

      expect(error).toBeDefined();
      expect(error.details[0].message).toContain('especial');
    });
  });

  describe('PWD-02: Hash de senha deve ser seguro', () => {
    test('Senha deve ser hasheada com bcrypt antes de salvar', async () => {
      const plainPassword = 'TestPassword123!';
      const user = new User({
        username: 'pwdtest',
        email: 'pwdtest@test.com',
        name: 'Password Test',
        passwordHash: plainPassword,
        role: 'guest'
      });

      await user.save();

      // Verificar que o hash é diferente da senha original
      expect(user.passwordHash).not.toBe(plainPassword);
      expect(user.passwordHash.length).toBeGreaterThan(50); // Bcrypt hash é longo

      // Verificar que a comparação funciona
      const isMatch = await user.comparePassword(plainPassword);
      expect(isMatch).toBe(true);

      // Limpar
      await User.deleteOne({ username: 'pwdtest' });
    });

    test('Senha incorreta deve falhar na comparação', async () => {
      const user = new User({
        username: 'pwdtest2',
        email: 'pwdtest2@test.com',
        name: 'Password Test 2',
        passwordHash: 'TestPassword123!',
        role: 'guest'
      });

      await user.save();

      const isMatch = await user.comparePassword('WrongPassword123!');
      expect(isMatch).toBe(false);

      // Limpar
      await User.deleteOne({ username: 'pwdtest2' });
    });
  });

  describe('PWD-03: Senha não deve ser exposta em respostas', () => {
    test('toSafeObject deve remover passwordHash', async () => {
      const user = new User({
        username: 'pwdtest3',
        email: 'pwdtest3@test.com',
        name: 'Password Test 3',
        passwordHash: 'TestPassword123!',
        role: 'guest'
      });

      await user.save();

      const safeObject = user.toSafeObject();
      expect(safeObject.passwordHash).toBeUndefined();

      // Limpar
      await User.deleteOne({ username: 'pwdtest3' });
    });

    test('Query padrão não deve incluir passwordHash', async () => {
      const user = new User({
        username: 'pwdtest4',
        email: 'pwdtest4@test.com',
        name: 'Password Test 4',
        passwordHash: 'TestPassword123!',
        role: 'guest'
      });

      await user.save();

      const foundUser = await User.findById(user._id);
      expect(foundUser.passwordHash).toBeUndefined();

      // Limpar
      await User.deleteOne({ username: 'pwdtest4' });
    });
  });
});

