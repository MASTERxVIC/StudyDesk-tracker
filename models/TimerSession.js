import mongoose from 'mongoose';

// Phone-PC timer sync: ek hi document (key 'current') me aaj ke session
// ki state rehti hai. Jo device last action karta hai (start/pause/
// resume/skip/end), wahi updatedAtMs ke saath yahan likhta hai;
// dusra device poll karke adopt kar leta hai. Last-write-wins.
const TimerSessionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    date: { type: String, default: '' }, // YYYY-MM-DD — session kis din ka hai
    anchor: { type: Number, default: -1 }, // session start millis, -1 = no session
    pauseStart: { type: Number, default: -1 },
    pausedTotal: { type: Number, default: 0 },
    shifts: { type: Array, default: [] }, // [{from, by}] pause-resume shifts
    accumMs: { type: Number, default: 0 }, // actual study time (pause/break excluded)
    accumAnchor: { type: Number, default: -1 }, // accum kis anchor ke session ka hai
    updatedAtMs: { type: Number, default: 0 }, // last action ka time — sync ka judge
    device: { type: String, default: '' }, // 'phone' | 'pc' — sirf jaankari ke liye
  },
  { timestamps: true }
);

export default mongoose.models.TimerSession ||
  mongoose.model('TimerSession', TimerSessionSchema);
