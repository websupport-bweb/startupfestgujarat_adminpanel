import axios from "axios";

export const createMediaAndRecognition = async (values) => {
  return await axios.post(
    `${process.env.REACT_APP_API_URL}/api/auth/mediaAndRecognition`,
    values
  );
};

export const removeMediaAndRecognition = async (_id) => {
  return await axios.delete(
    `${process.env.REACT_APP_API_URL}/api/auth/remove/mediaAndRecognition/${_id}`
  );
};

export const listMediaAndRecognition = async () => {
  return await axios.get(
    `${process.env.REACT_APP_API_URL}/api/auth/list/mediaAndRecognition`
  );
};

export const updateMediaAndRecognition= async (_id, values) => {
  return await axios.put(
    `${process.env.REACT_APP_API_URL}/api/auth/update/mediaAndRecognition/${_id}`,
    values
  );
};

export const getMediaAndRecognition = async (_id) => {
  return await axios.get(
    `${process.env.REACT_APP_API_URL}/api/auth/get/mediaAndRecognition/${_id}`
  );
};
