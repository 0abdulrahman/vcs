const DATABASE = {
  users: [
    {
      id: 1,
      email: "test@test.com",
      username: "test",
      password: "test",
      name: "Test User",
      createdAt: new Date(),
      updatedAt: new Date(),
      role: "admin",
    },
    {
      id: 2,
      email: "test2@test.com",
      username: "test2",
      password: "test2",
      name: "Test User 2",
      createdAt: new Date(),
      updatedAt: new Date(),
      role: "user",
    },
  ],
};

export const verifyLogin = ({ username, password }: { username: string; password: string }) => {
  const user = DATABASE.users.find((user) => user.username === username && user.password === password);

  // Brute Force

  if (!user) {
    throw new Error("Email or password is incorrect");
  }

  return { user, token: "1234567890" };
};
