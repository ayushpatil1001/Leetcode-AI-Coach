import api from "./api";

const API = "/api/analyze-problem";

export const analyzeProblem = async (problem) => {
  const response = await api.post(API, {
    problem,
  });

  return response.data;
};

export const explainProblem = async (problem, language = "Python") => {
  const response = await api.post(`${API}/explain`, {
    input: problem,
    language,
  });

  return response.data;
};

export const runCode = async (code, language) => {
  const response = await api.post(`${API}/run-code`, {
    code,
    language,
  });

  return response.data;
};
