require('dotenv').config();
const mongoose = require('mongoose'), bcrypt = require('bcryptjs'), User = require('./models/User'), Journal = require('./models/Journal');
const S = [['A calm morning','Woke up early, made tea and watched the sunrise. Felt grateful for small things.','😊'],['Tough day at work','Deadlines piled up and I felt overwhelmed. Tomorrow I will plan better.','😔'],['Big news!','I finished my first full project today. I cannot stop smiling, what a feeling!','🤩'],['Just a regular day','Nothing special happened. Read a little, walked a little.','😐'],['Frustrating traffic','Lost an hour in traffic and snapped at a friend. Need to apologise.','😡'],['Weekend reflections','Spent time with family. Realised how much I value quiet evenings and good conversation.','😊'],['New habit','Started journaling every night. It already helps me untangle my thoughts.','🤩'],['Rainy thoughts','The rain kept me inside. I thought about old friends and missed them.','😔']];
(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteOne({ email: 'demo@mydiary.com' });
  const u = await User.create({ name: 'Demo User', email: 'demo@mydiary.com', password: await bcrypt.hash('demo1234', 10) });
  await Journal.deleteMany({ user: u._id });
  for (let i = 0; i < S.length; i++) await new Journal({ user: u._id, title: S[i][0], content: S[i][1], mood: S[i][2], date: new Date(Date.now() - i * 864e5), isFavorite: i % 3 === 0 }).save();
  console.log('Seeded. Login: demo@mydiary.com / demo1234'); process.exit();
})();
