import React, { useState, useEffect } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Form,
  Col,
  Container,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Label,
  Input,
  Row,
} from "reactstrap";
import BreadCrumb from "../../Components/Common/BreadCrumb";
import DataTable from "react-data-table-component";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import {
  createMediaAndRecognition,
  getMediaAndRecognition,
  removeMediaAndRecognition,
  updateMediaAndRecognition,
  listMediaAndRecognition,
} from "../../functions/MediaAndRecognition/MediaAndRecognition";

const initialState = {
  title: "",
  image: "",
  link: "",
};

const MediaAndRecognition = () => {
  const [values, setValues] = useState(initialState);
  const { title, image, link } = values;

  const [formErrors, setFormErrors] = useState({});
  const [isSubmit, setIsSubmit] = useState(false);
  const [filter, setFilter] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [updateForm, setUpdateForm] = useState(false);

  const [query, setQuery] = useState("");

  const [_id, set_Id] = useState("");
  const [remove_id, setRemove_id] = useState("");

  const [mediaList, setMediaList] = useState([]);

  const [photoAdd, setPhotoAdd] = useState("");
  const [checkImagePhoto, setCheckImagePhoto] = useState(false);

  // Error states
  const [errTitle, setErrTitle] = useState(false);
  const [errImage, setErrImage] = useState(false);

  // Pagination and sorting states
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [pageNo, setPageNo] = useState(0);
  const [column, setcolumn] = useState();
  const [sortDirection, setsortDirection] = useState();

  useEffect(() => {
    if (Object.keys(formErrors).length === 0 && isSubmit) {
      // Form is valid
    }
  }, [formErrors, isSubmit]);

  useEffect(() => {
    fetchUsers(); // fetch page 1 of users
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [pageNo, perPage, column, sortDirection, query, filter]);

  const handleSort = (column, sortDirection) => {
    setcolumn(column.sortField);
    setsortDirection(sortDirection);
  };

  const handlePerRowsChange = async (newPerPage, page) => {
    setPerPage(newPerPage);
    setPageNo(page - 1);
  };

  const handlePageChange = (page) => {
    setPageNo(page - 1);
  };

  const handleFilter = (e) => {
    setFilter(e.target.checked);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const requestData = {
        skip: pageNo * perPage,
        per_page: perPage,
        sorton: column,
        sortdir: sortDirection,
        match: query,
      };

      const response = await fetch(
        `${process.env.REACT_APP_API_URL}/api/auth/list-by-params/mediaAndRecognition`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestData),
        }
      );

      if (!response.ok) {
        throw new Error("Network response was not ok");
      }

      const result = await response.json();
      if (result && result.length > 0) {
        setTotalRows(result[0].count);
        setMediaList(result[0].data);
      } else {
        setTotalRows(0);
        setMediaList([]);
      }
    } catch (error) {
      toast.error("Error fetching media data!");
      setMediaList([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCancel = (e) => {
    e.preventDefault();
    setIsSubmit(false);
    setShowForm(false);
    setUpdateForm(false);
    setPhotoAdd("");
    setCheckImagePhoto(false);
    setValues(initialState);
  };

  const PhotoUpload = (e) => {
    if (e.target.files.length > 0) {
      let imageurl = URL.createObjectURL(e.target.files[0]);
      setPhotoAdd(imageurl);
      setValues({ ...values, image: e.target.files[0] });
      setCheckImagePhoto(true);
    }
  };

  const [modal_delete, setmodal_delete] = useState(false);
  const tog_delete = (_id) => {
    setmodal_delete(!modal_delete);
    setRemove_id(_id);
  };

  const handleTog_edit = (_id) => {
    setIsSubmit(false);
    setUpdateForm(true);
    setShowForm(true);
    set_Id(_id);
    
    getMediaAndRecognition(_id)
      .then((res) => {
        setValues({
          title: res.title,
          image: res.image,
          link: res.link || "",
        });
        
        if (res.image) {
          setPhotoAdd(`${process.env.REACT_APP_API_URL}/${res.image}`);
          setCheckImagePhoto(true);
        }
      })
      .catch((err) => {
        toast.error("Error fetching media details!");
      });
  };

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmitCancel = (e) => {
    e.preventDefault();
    setIsSubmit(false);
    setShowForm(false);
    setUpdateForm(false);
    setValues(initialState);
    setFormErrors({});
    setPhotoAdd("");
    setCheckImagePhoto(false);
  };

  const handleClick = (e) => {
    e.preventDefault();
    setIsSubmit(true);
    
    let errors = validate(values);
    setFormErrors(errors);

    if (Object.keys(errors).length === 0) {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("image", values.image);
      formData.append("link", values.link);

      createMediaAndRecognition(formData)
        .then((res) => {
          if (res.data) {
            setValues(initialState);
            setCheckImagePhoto(false);
            setIsSubmit(false);
            setFormErrors({});
            setShowForm(false);
            setPhotoAdd("");
            fetchUsers();
            toast.success("Media & Recognition Added Successfully!");
          } else {
            toast.error("There is some error Please try again!");
          }
        })
        .catch((err) => {
          toast.error("There is some error Please try again!");
        });
    }
  };

  const handleDelete = (e) => {
    e.preventDefault();
    removeMediaAndRecognition(remove_id)
      .then((res) => {
        setmodal_delete(!modal_delete);
        fetchUsers();
        toast.success("Media & Recognition Removed Successfully!");
      })
      .catch((err) => {
        toast.error("There is some error Please try again!");
      });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    let errors = validate(values);
    setFormErrors(errors);
    setIsSubmit(true);

    if (Object.keys(errors).length === 0) {
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("image", values.image);
      formData.append("link", values.link);
      
      updateMediaAndRecognition(_id, formData)
        .then((res) => {
          setUpdateForm(false);
          setShowForm(false);
          setValues(initialState);
          setCheckImagePhoto(false);
          setPhotoAdd("");
          fetchUsers();
          toast.success("Media & Recognition Added Successfully!");
        })
        .catch((err) => {
          toast.error("There is some error Please try again!");
        });
    }
  };

  const validate = (values) => {
    const errors = {};

    if (!values.title) {
      errors.title = "Title is required";
      setErrTitle(true);
    } else {
      setErrTitle(false);
    }

    // Only require image for new entries, not for updates
    if (!updateForm && !values.image) {
      errors.image = "Image is required";
      setErrImage(true);
    } else {
      setErrImage(false);
    }

    return errors;
  };

  const validTitle = errTitle && isSubmit ? "form-control is-invalid" : "form-control";
  const validImage = errImage && isSubmit ? "form-control is-invalid" : "form-control";

  const columns = [
    {
      name: <span className="font-weight-bold fs-13">SR No.</span>,
      selector: (row, index) => pageNo * perPage + index + 1,
      sortable: false,
      minWidth: "70px",
    },
    {
      name: <span className="font-weight-bold fs-13">Title</span>,
      selector: (row) => row.title,
      sortable: true,
      sortField: "title",
      minWidth: "200px",
    },
    {
      name: <span className="font-weight-bold fs-13">Image</span>,
      selector: (row) => (
        <img
          src={`${process.env.REACT_APP_API_URL}/${row.image}`}
          alt={row.title}
          style={{ width: "50px", height: "50px", objectFit: "cover" }}
        />
      ),
      sortable: false,
      minWidth: "100px",
    },
    {
      name: <span className="font-weight-bold fs-13">Link</span>,
      selector: (row) => row.link || "N/A",
      sortable: true,
      sortField: "link",
      minWidth: "200px",
    },
    {
      name: <span className="font-weight-bold fs-13">Action</span>,
      selector: (row) => {
        return (
          <React.Fragment>
            <div className="d-flex gap-2">
              <div className="edit">
                <button
                  className="btn btn-sm btn-success edit-item-btn"
                  data-bs-toggle="modal"
                  data-bs-target="#showModal"
                  onClick={() => handleTog_edit(row._id)}
                >
                  Edit
                </button>
              </div>

              <div className="remove">
                <button
                  className="btn btn-sm btn-danger remove-item-btn"
                  data-bs-toggle="modal"
                  data-bs-target="#deleteRecordModal"
                  onClick={() => tog_delete(row._id)}
                >
                  Remove
                </button>
              </div>
            </div>
          </React.Fragment>
        );
      },
      sortable: false,
      minWidth: "180px",
    },
  ];

  document.title = "Media & Recognition | Startup Fest Gujarat";

  return (
    <React.Fragment>
      <ToastContainer />
      <div className="page-content">
        <Container fluid>
          <BreadCrumb
            maintitle="Media & Recognition"
            title="Media & Recognition"
            pageTitle="Master"
          />
          <Row>
            <Col lg={12}>
              <Card>
                <CardHeader>
                  <Row className="g-4 mb-1">
                    <Col className="col-sm" lg={4} md={6} sm={6}>
                      <h2 className="card-title mb-0 fs-4 mt-2">
                        Media & Recognition
                      </h2>
                    </Col>

                    <Col sm={6} lg={4} md={6}>
                      <div className="d-flex justify-content-end align-items-center mt-2">
                        {!showForm && (
                          <div className="text-start me-3">
                            <Input
                              type="checkbox"
                              className="form-check-input"
                              name="filter"
                              value={filter}
                              defaultChecked={true}
                              onChange={handleFilter}
                            />
                            <Label className="form-check-label ms-2">
                              Active
                            </Label>
                          </div>
                        )}
                      </div>
                    </Col>

                    <Col className="col-sm" lg={4} md={6} sm={6}>
                      <div className="d-flex justify-content-end align-items-center mt-2">
                        {showForm ? (
                          <button
                            className="btn bg-success text-light mb-3 me-3"
                            onClick={() => {
                              setShowForm(false);
                              setUpdateForm(false);
                              setFormErrors({});
                              setValues(initialState);
                              setPhotoAdd("");
                              setCheckImagePhoto(false);
                            }}
                          >
                            <i className="ri-list-check align-bottom me-1"></i>{" "}
                            List
                          </button>
                        ) : (
                          <Button
                            color="success"
                            className="add-btn me-3"
                            onClick={() => {
                              setShowForm(!showForm);
                              setUpdateForm(false);
                              setFormErrors({});
                              setValues(initialState);
                              setPhotoAdd("");
                              setCheckImagePhoto(false);
                            }}
                            id="create-btn"
                          >
                            <i className="ri-add-line align-bottom me-1"></i>
                            Add
                          </Button>
                        )}

                        {!showForm && (
                          <div className="search-box me-3">
                            <input
                              className="form-control search"
                              placeholder="Search..."
                              onChange={(e) => setQuery(e.target.value)}
                            />
                            <i className="ri-search-line search-icon "></i>
                          </div>
                        )}
                      </div>
                    </Col>
                  </Row>
                </CardHeader>

                {/* ADD FORM  */}
                <div
                  style={{
                    display: showForm && !updateForm ? "block" : "none",
                  }}
                >
                  <CardBody>
                    <React.Fragment>
                      <Col xxl={12}>
                        <Card className="">
                          <CardBody>
                            <div className="live-preview">
                              <Form>
                                <Row>
                                  <Col lg={6}>
                                    <div className="form-floating mb-3">
                                      <Input
                                        type="text"
                                        className={validTitle}
                                        placeholder="Enter Title"
                                        required
                                        name="title"
                                        value={title}
                                        onChange={handleChange}
                                      />
                                      <Label>
                                        Title{" "}
                                        <span className="text-danger">*</span>
                                      </Label>
                                      {isSubmit && (
                                        <p className="text-danger">
                                          {formErrors.title}
                                        </p>
                                      )}
                                    </div>
                                  </Col>

                                  <Col lg={6}>
                                    <div className="form-floating mb-3">
                                      <Input
                                        type="url"
                                        className="form-control"
                                        placeholder="Enter Link (Optional)"
                                        name="link"
                                        value={link}
                                        onChange={handleChange}
                                      />
                                      <Label>Link (Optional)</Label>
                                    </div>
                                  </Col>
                                </Row>

                                <Row>
                                  <Col lg={12}>
                                    <label>
                                      Add Image{" "}
                                      <span className="text-danger">*</span>
                                    </label>
                                    <input
                                      type="file"
                                      name="image"
                                      className={validImage}
                                      accept=".jpg, .jpeg, .png"
                                      onChange={PhotoUpload}
                                    />
                                    {isSubmit && (
                                      <p className="text-danger">
                                        {formErrors.image}
                                      </p>
                                    )}
                                    {checkImagePhoto ? (
                                      <img
                                        className="m-2"
                                        src={photoAdd}
                                        alt="Preview"
                                        width="300"
                                        height="200"
                                      />
                                    ) : null}
                                  </Col>
                                </Row>

                                <div className="mt-4">
                                  <div className="hstack gap-2 justify-content-end">
                                    <button
                                      type="submit"
                                      className="btn btn-success"
                                      id="add-btn"
                                      onClick={handleClick}
                                    >
                                      Add Media
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger"
                                      onClick={handleSubmitCancel}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </Form>
                            </div>
                          </CardBody>
                        </Card>
                      </Col>
                    </React.Fragment>
                  </CardBody>
                </div>

                {/* UPDATE FORM  */}
                <div style={{ display: updateForm ? "block" : "none" }}>
                  <CardBody>
                    <React.Fragment>
                      <Col xxl={12}>
                        <Card className="">
                          <CardBody>
                            <div className="live-preview">
                              <Form>
                                <Row>
                                  <Col lg={6}>
                                    <div className="form-floating mb-3">
                                      <Input
                                        type="text"
                                        className={validTitle}
                                        placeholder="Enter Title"
                                        required
                                        name="title"
                                        value={title}
                                        onChange={handleChange}
                                      />
                                      <Label>
                                        Title{" "}
                                        <span className="text-danger">*</span>
                                      </Label>
                                      {isSubmit && (
                                        <p className="text-danger">
                                          {formErrors.title}
                                        </p>
                                      )}
                                    </div>
                                  </Col>

                                  <Col lg={6}>
                                    <div className="form-floating mb-3">
                                      <Input
                                        type="url"
                                        className="form-control"
                                        placeholder="Enter Link (Optional)"
                                        name="link"
                                        value={link}
                                        onChange={handleChange}
                                      />
                                      <Label>Link (Optional)</Label>
                                    </div>
                                  </Col>
                                </Row>

                                <Row>
                                  <Col lg={12}>
                                    <label>Update Image</label>
                                    <input
                                      type="file"
                                      name="image"
                                      className="form-control"
                                      accept=".jpg, .jpeg, .png"
                                      onChange={PhotoUpload}
                                    />
                                    {checkImagePhoto ? (
                                      <img
                                        className="m-2"
                                        src={photoAdd}
                                        alt="Preview"
                                        width="300"
                                        height="200"
                                      />
                                    ) : null}
                                  </Col>
                                </Row>

                                <div className="mt-4">
                                  <div className="hstack gap-2 justify-content-end">
                                    <button
                                      type="submit"
                                      className="btn btn-success"
                                      id="add-btn"
                                      onClick={handleUpdate}
                                    >
                                      Update Media
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline-danger"
                                      onClick={handleUpdateCancel}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              </Form>
                            </div>
                          </CardBody>
                        </Card>
                      </Col>
                    </React.Fragment>
                  </CardBody>
                </div>

                {/* LIST */}
                <div style={{ display: !showForm ? "block" : "none" }}>
                  <CardBody>
                    <div>
                      <div className="table-responsive table-card mt-1 mb-1 text-right">
                        <DataTable
                          columns={columns}
                          data={mediaList}
                          progressPending={loading}
                          sortServer
                          onSort={handleSort}
                          pagination
                          paginationServer
                          paginationTotalRows={totalRows}
                          paginationDefaultPage={pageNo + 1}
                          onChangeRowsPerPage={handlePerRowsChange}
                          onChangePage={handlePageChange}
                          highlightOnHover
                        />
                      </div>
                    </div>
                  </CardBody>
                </div>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/*Remove Modal*/}
      <Modal
        isOpen={modal_delete}
        toggle={() => {
          tog_delete();
          setFormErrors({});
        }}
        centered
      >
        <ModalHeader
          className="bg-light p-3"
          toggle={() => {
            setmodal_delete(!modal_delete);
          }}
        >
          <span style={{ marginRight: "210px" }}>Remove Media</span>
        </ModalHeader>

        <form>
          <ModalBody>
            <div className="mt-2 text-center">
              <lord-icon
                src="https://cdn.lordicon.com/gsqxdxog.json"
                trigger="loop"
                colors="primary:#f7b84b,secondary:#f06548"
                style={{ width: "100px", height: "100px" }}
              ></lord-icon>
              <div className="mt-4 pt-2 fs-15 mx-4 mx-sm-5">
                <h4>Are you sure ?</h4>
                <p className="text-muted mx-4 mb-0">
                  Are you Sure You want to Remove this Record ?
                </p>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <div className="hstack gap-2 justify-content-end">
              <button
                type="submit"
                className="btn btn-danger"
                id="add-btn"
                onClick={handleDelete}
              >
                Remove
              </button>
              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => setmodal_delete(false)}
              >
                Close
              </button>
            </div>
          </ModalFooter>
        </form>
      </Modal>
    </React.Fragment>
  );
};

export default MediaAndRecognition;
