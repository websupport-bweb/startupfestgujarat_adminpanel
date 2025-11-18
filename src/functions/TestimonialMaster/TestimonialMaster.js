import axios from "axios";

export const createTestimonialMaster = async (values) => {
  return await axios.post(
    `${process.env.REACT_APP_API_URL}/api/auth/testimonialMaster`,
    values
  );
};

export const removeTestimonialMaster = async (_id) => {
  return await axios.delete(
    `${process.env.REACT_APP_API_URL}/api/auth/remove/testimonialMaster/${_id}`
  );
};

export const listTestimonialMaster = async () => {
  return await axios.get(
    `${process.env.REACT_APP_API_URL}/api/auth/list/testimonialMaster`
  );
};

export const updateTestimonialMaster = async (_id, values) => {
  return await axios.put(
    `${process.env.REACT_APP_API_URL}/api/auth/update/testimonialMaster/${_id}`,
    values
  );
};

export const getTestimonialMaster = async (_id) => {
  return await axios.get(
    `${process.env.REACT_APP_API_URL}/api/auth/get/testimonialMaster/${_id}`
  );
};