
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary"; 
import dotenv from "dotenv"; 
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

cloudinary.config({ 
        cloud_name: 'dccx5swfa', 
        api_key: '144365115657146', 
        api_secret: 'Rw_zPzNk_EdZQEHrXSC9KTDyKR8' 
    });
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.use(cors());
app.use(express.json());

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/constructionDB";

mongoose
  .connect(mongoURI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const maintenanceSchema = new mongoose.Schema({
  year: String,
  otherYear: String,
  work: String,
  amount: String,
});

const formSchema = new mongoose.Schema({
  nameOfRegion: String,
  nameOfCircle: String,
  nameOfDivision: String,
  nameOfSubDivision: String,
  taluka: String,
  nameOfBuilding: String,
  userDepartment: String,
  prbNumber: String,
  serialNoInPRB: String,
  residentialType: String,
  recordValue: String,
  yearOfConstruction: String,
  typeOfStructure: String,
  otherTypeOfStructure: String,
  natureOfBuilding: String,
  otherNature: String,
  area: String,
  otherArea: String,
  noOfStories: String,
  inspectionDate: String,
  remarks: String,
  maintenance: [maintenanceSchema],
  imageUrl: String,
}, { timestamps: true });

const Form = mongoose.model("Form", formSchema);

app.post("/api/forms", upload.single("image"), async (req, res) => {
  try {
    const { formData } = req.body;
    const parsedFormData = JSON.parse(formData);

    let imageUrl = "";

    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(
          `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
          { folder: "construction-images" } 
        );
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Error uploading image to Cloudinary:", uploadError.message);
        res.status(500).json({ error: "Image upload failed, but form data was received." });
        return; 
      }
    }

    const form = new Form({
      ...parsedFormData,
      imageUrl,
    });

    await form.save();
    res.status(201).json({ message: "Form saved successfully" });
  } catch (error) {
    console.error("An unhandled error occurred during form submission:", error);
    res.status(500).json({ error: "Server error" });
  }
});

app.get("/api/forms", async (req, res) => {
  try {
    const forms = await Form.find().sort({ _id: -1 });
    res.json(forms);
  } catch (error) {
    console.error("Error fetching forms:", error);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
