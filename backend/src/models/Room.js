import mongoose from 'mongoose'

const roomSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    language: {
      type: String,
      default: 'javascript',
    },
    source: {
      type: String,
      default: '',
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  { timestamps: true },
)

export default mongoose.models.Room || mongoose.model('Room', roomSchema)
