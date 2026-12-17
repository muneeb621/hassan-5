import mongoose from 'mongoose';

await mongoose.connect('mongodb://127.0.0.1:27017/eventsphere_expo');
const db = mongoose.connection;
const feedbacks = db.collection('feedbacks');
console.log('feedback total', await feedbacks.countDocuments());
console.log('smoke notes', JSON.stringify(await feedbacks.find({ subject: /smoke|socket/i }).project({ subject: 1 }).toArray()));

const booths = db.collection('booths');
console.log('booths', await booths.countDocuments());
const dup = await booths
  .aggregate([
    { $match: { exhibitor: { $ne: null } } },
    { $group: { _id: { expo: '$expo', exhibitor: '$exhibitor' }, n: { $sum: 1 } } },
    { $match: { n: { $gt: 1 } } },
  ])
  .toArray();
console.log('duplicate exhibitor per expo', JSON.stringify(dup));
console.log('allocated without exhibitor', await booths.countDocuments({ status: 'allocated', exhibitor: null }));
console.log('pending without reservedBy', await booths.countDocuments({ status: 'pending', reservedBy: null }));

await mongoose.disconnect();
