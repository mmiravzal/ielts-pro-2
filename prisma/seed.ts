import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const READING_HTML = `
<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{font-family:system-ui;padding:24px;color:#141238;line-height:1.6}
h2{color:#2E31D4}label{display:block;margin:12px 0}
button{margin-top:16px;background:#2E31D4;color:#fff;border:0;border-radius:999px;padding:10px 22px;font-weight:600;cursor:pointer}</style>
</head><body>
<h2>Reading — The History of Tea</h2>
<p>Read the passage, then answer the questions.</p>
<p><em>Tea originated in China and spread along trade routes...</em></p>
<label>1. Tea originated in: 
  <select name="q1"><option></option><option value="china">China</option><option value="india">India</option></select></label>
<label>2. Tea spread via trade routes.
  <input type="radio" name="q2" value="true"> True
  <input type="radio" name="q2" value="false"> False</label>
<label>3. One word for the drink's origin region: <input name="q3" placeholder="type here"></label>
<button data-submit-test>Submit</button>
</body></html>`;

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const teacher = await prisma.user.upsert({
    where: { email: "teacher@ielts.pro" },
    update: {},
    create: { fullName: "Shohruh Rustamboyev", email: "teacher@ielts.pro", passwordHash, role: "ADMIN" },
  });

  const group = await prisma.group.create({ data: { name: "IELTS Morning", teacherId: teacher.id } });

  const anvar = await prisma.user.create({
    data: { fullName: "Anvar Karimov", personalId: "IELTS-A1B2C3", role: "STUDENT", groupId: group.id, createdById: teacher.id },
  });
  await prisma.user.create({
    data: { fullName: "Dilnoza Yusupova", personalId: "IELTS-D4E5F6", role: "STUDENT", groupId: group.id, createdById: teacher.id },
  });

  const reading = await prisma.practiceTest.create({
    data: {
      title: "Reading Practice 1",
      skill: "READING",
      durationMins: 60,
      questionCount: 3,
      htmlContent: READING_HTML,
      answerKey: { q1: "china", q2: "true", q3: "china" },
      authorId: teacher.id,
      assignments: { create: [{ groupId: group.id }] },
    },
  });

  await prisma.practiceTest.create({
    data: {
      title: "Writing Task 2 — Technology",
      skill: "WRITING",
      durationMins: 40,
      promptText: "Some people think technology makes life more complex. To what extent do you agree?",
      authorId: teacher.id,
      assignments: { create: [{ groupId: group.id }] },
    },
  });

  await prisma.message.create({
    data: {
      type: "ANNOUNCEMENT",
      subject: "Welcome to IELTS Morning",
      body: "Complete Reading Practice 1 and Listening this week. Good luck!",
      senderId: teacher.id,
      groupId: group.id,
    },
  });

  console.log("Seed complete.");
  console.log("  Teacher login:  teacher@ielts.pro / password123");
  console.log(`  Student login:  Anvar Karimov / IELTS-A1B2C3`);
  console.log(`  (reading test id: ${reading.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
