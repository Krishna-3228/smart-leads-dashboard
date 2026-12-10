import User from "../models/user.model";
import bcrypt from "bcryptjs";

let hasSeeded = false;

const DEFAULT_PASSWORD = "password123";

const DEFAULT_USERS: Array<{
  name: string;
  email: string;
  role: "admin" | "sales";
}> = [
  { name: "Admin User", email: "admin@test.com", role: "admin" },
  { name: "Naira", email: "naira@test.com", role: "sales" },
];

export const seedDefaultUsers = async () => {
  if (hasSeeded) return;

  try {
    for (const defaultUser of DEFAULT_USERS) {
      const existing = await User.findOne({ email: defaultUser.email }).select(
        "_id role"
      );

      if (!existing) {
        const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);
        await User.create({
          name: defaultUser.name,
          email: defaultUser.email,
          password: hashedPassword,
          role: defaultUser.role,
        });
        console.log(
          `Default ${defaultUser.role} user (${defaultUser.email}) seeded successfully.`
        );
      } else if (existing.role !== defaultUser.role) {
        existing.role = defaultUser.role;
        await existing.save();
      }
    }

    hasSeeded = true;
  } catch (error) {
    console.error("Error seeding default users:", error);
  }
};
