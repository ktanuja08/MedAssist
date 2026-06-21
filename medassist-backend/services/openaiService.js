const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Ensure API key is present; otherwise fallback to empty schedule
if (!process.env.OPENAI_API_KEY) {
  console.warn('⚠️ OpenAI API key not set. All AI schedule generation will return empty results.');
}


/**
 * Generate medication schedule from prescription text using OpenAI.
 * Returns an empty array on any error to avoid predefined mock data.
 */
const generateMedicationSchedule = async (prescriptionText) => {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a medical assistant AI. Extract medication details from the given prescription text and return a JSON array of objects with fields: medicineName, dosage, timing (MUST be in 'HH:MM AM/PM' format, e.g. '08:15 AM', '09:30 PM'), frequency (e.g. 'Daily', 'Alternate Days', 'Weekly'), and instruction (e.g. 'After food', 'On empty stomach'). Ensure all extracted values are sensible and medically sound based on the text. Only include medications that appear in the provided text." },
        { role: "user", content: prescriptionText }
      ],
      response_format: { type: "json_object" }
    });
    const content = JSON.parse(response.choices[0].message.content);
    const meds = content.medications || content;
    // Ensure we have an array
    const medsArray = Array.isArray(meds) ? meds : [];
    const lowerInput = prescriptionText.toLowerCase();
    const filtered = medsArray.filter(med => med.medicineName && lowerInput.includes(med.medicineName.toLowerCase()));
    // If filter removed all entries (e.g., name variation), fall back to original array
    const finalMeds = filtered.length > 0 ? filtered : medsArray;
    return JSON.stringify(finalMeds);
  } catch (error) {
    console.error('OpenAI Error (generateMedicationSchedule):', error);
    // Return empty schedule on error to avoid fake data
    return JSON.stringify([]);
  }
};

/**
 * Extract medication schedule from an uploaded prescription image using OpenAI Vision.
 * Returns an empty array on any error.
 */
const extractFromImage = async (base64Image, mimetype = 'image/jpeg') => {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are a medical assistant AI. Extract medication details from the provided prescription image. Return a JSON array of objects with fields: medicineName, dosage, timing (MUST be in 'HH:MM AM/PM' format, e.g. '08:15 AM', '09:30 PM'), frequency (e.g. 'Daily', 'Alternate Days', 'Weekly'), and instruction (e.g. 'After food', 'On empty stomach'). Ensure all extracted values are sensible and medically sound based on the image content." },
        { role: "user", content: [
          { type: "text", text: "Please extract medications from this prescription image." },
          { type: "image_url", image_url: { url: `data:${mimetype};base64,${base64Image}` } }
        ] }
      ],
      response_format: { type: "json_object" }
    });
    const content = JSON.parse(response.choices[0].message.content);
    return JSON.stringify(content.medications || content);
  } catch (error) {
    console.error('OpenAI Vision Error (extractFromImage):', error);
    // Return empty schedule on error
    return JSON.stringify([]);
  }
};

module.exports = {
  generateMedicationSchedule,
  extractFromImage,
};