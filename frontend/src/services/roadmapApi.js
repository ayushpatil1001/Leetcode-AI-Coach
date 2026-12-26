import api from "./api";

export const generateRoadmap = async (concept, weeks = 4) => {
  const response = await api.post("/api/generate-roadmap", {
    concept,
    weeks: Number(weeks) || 4,
  });

  return response.data;
};
