import mongoose ,{model , Schema} from "mongoose";
import { TaskModel } from "./task.model.ts";


export interface IBoard {
  title: string;
  description?: string;
  owner: mongoose.Types.ObjectId;
}
const boardSchema = new Schema<IBoard>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);
export const BoardModel = model("Board",boardSchema);
export const deleteBoardAll = async(id:mongoose.Types.ObjectId)=>{
  const session = await mongoose.startSession();
  try{
    //delete all tasks related to that id 
    await TaskModel.deleteMany({owner:id},{session});
    // delete all boards related to that id
    await BoardModel.deleteMany({owner:id},{session});
    session.commitTransaction();
    
  }catch(error){
    session.abortTransaction();
    throw error;
  }finally{
    session.endSession();
  }
}
//functions/methods

