import argon2 from "argon2";

export const password = {
  hash(plainText: string) {
    return argon2.hash(plainText, {
      type: argon2.argon2id,
      memoryCost: 19_456, // KiB = 19 MiB
      timeCost: 2,
      parallelism: 1,
    });
  },

  verify(hashedPassword: string, plainText: string) {
    return argon2.verify(hashedPassword, plainText);
  },
};
