import React, { useState, useEffect } from "react";
import {
  Card,
  CardBody,
  Col,
  Container,
  Row,
  CardHeader,
  Nav,
  NavItem,
  NavLink,
  TabContent,
  TabPane,
  Label,
  Input,
  Button,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormFeedback,
  UncontrolledTooltip,
} from "reactstrap"; 
import DataTable from "react-data-table-component"; 
import "react-toastify/dist/ReactToastify.css";

//import action
import {
  createTestimonialMaster,
  removeTestimonialMaster,
  listTestimonialMaster,
  updateTestimonialMaster,
  getTestimonialMaster,
} from "../../functions/TestimonialMaster/TestimonialMaster";
 
import Breadcrumbs from "../../Components/Common/BreadCrumb";
import { toast } from "react-toastify";

const initialState = {
  title: "",
  designation: "",
  description: "",
  image: "",
  isActive: true,
};

const TestimonialMaster = () => {
  const [values, setValues] = useState(initialState);
  const { title, designation, description, image, isActive } = values;

  const [formErrors, setFormErrors] = useState({});
  const [isSubmit, setIsSubmit] = useState(false);
  const [filter, setFilter] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [updateForm, setUpdateForm] = useState(false);

  const [query, setQuery] = useState("");

  const [_id, set_Id] = useState("");
  const [remove_id, setRemove_id] = useState("");

  const [testimonialList, setTestimonialList] = useState([]);

  const [photoAdd, setPhotoAdd] = useState("");
  const [checkImagePhoto, setCheckImagePhoto] = useState(false);

  // Error states
  const [errTitle, setErrTitle] = useState(false);
  const [errDesignation, setErrDesignation] = useState(false);
  const [errDescription, setErrDescription] = useState(false);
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
      console.log("no errors");
    }
  }, [formErrors, isSubmit]);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [pageNo, perPage, column, sortDirection, query, filter]);

  const handleSort = (column, sortDirection) => {
    setcolumn(column.sortField);
    setsortDirection(sortDirection);
  };

  const handlePerRowsChange = async (newPerPage, page) => {
    setPageNo(page - 1);
    setPerPage(newPerPage);
  };

  const handlePageChange = (page) => {
    setPageNo(page - 1);
  };

  const handleFilter = (e) => {
    setQuery(e.target.value);
  };

  const fetchUsers = async () => {
    setLoading(true);
    let skip = pageNo * perPage;
    let res = await listTestimonialMaster({
      skip,
      per_page: perPage,
      sorton: column,
      sortdir: sortDirection,
      match: query,
    });
    console.log(res)
    if (res) {
      setTestimonialList(res);
      setTotalRows(res.length);
    }
    setLoading(false);
  };

  const handleUpdateCancel = (e) => {
    e.preventDefault();
    setIsSubmit(false);
    setUpdateForm(false);
    setShowForm(false);
    setCheckImagePhoto(false);
    setValues(initialState);
    setPhotoAdd("");
  };

  const PhotoUpload = (e) => {
    if (e.target.files.length > 0) {
      const image = new FileReader();
      image.onload = () => {
        if (image.readyState === 2) {
          setPhotoAdd(image.result);
          setCheckImagePhoto(true);
        }
      };
      image.readAsDataURL(e.target.files[0]);
    }
  };

  const [modal_delete, setmodal_delete] = useState(false);
  const tog_delete = (_id) => {
    setmodal_delete(!modal_delete);
    setRemove_id(_id);
  };

  const handleTog_edit = (_id) => {
    set_Id(_id);
    setIsSubmit(false);
    setUpdateForm(true);
    setShowForm(true);
    getTestimonialMaster(_id)
      .then((res) => {
        console.log(res)
        setValues({
          ...values,
          title: res?.title,
          designation: res?.designation,
          description: res?.description,
          image: res?.image,
          isActive: res?.isActive,
        });
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
  };

  const handleSubmitCancel = (e) => {
    e.preventDefault();
    setIsSubmit(false);
    setUpdateForm(false);
    setShowForm(false);
    setCheckImagePhoto(false);
    setValues(initialState);
    setPhotoAdd("");
  };

  const handleClick = (e) => {
    e.preventDefault();
    setFormErrors({});
    let errors = validate(values);
    setFormErrors(errors);
    setIsSubmit(true);

    if (Object.keys(errors).length === 0) {
      const formdata = new FormData();
      formdata.append("title", values.title);
      formdata.append("designation", values.designation);
      formdata.append("description", values.description);
      formdata.append("isActive", values.isActive);
      if (checkImagePhoto) {
        formdata.append("image", document.getElementById("image").files[0]);
      }

      createTestimonialMaster(formdata)
        .then((res) => {
          if (res.isOk) {
            setValues(initialState);
            setShowForm(false);
            setCheckImagePhoto(false);
            setPhotoAdd("");
            fetchUsers();
            setIsSubmit(false);
            toast.success("Testimonial created successfully");
          }
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const handleDelete = (e) => {
    e.preventDefault();
    removeTestimonialMaster(remove_id)
      .then((res) => {
        setmodal_delete(false);
        fetchUsers();
        toast.success("Testimonial deleted successfully");
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    setFormErrors({});
    let errors = validate(values);
    setFormErrors(errors);
    setIsSubmit(true);
    if (Object.keys(errors).length === 0) {
      const formdata = new FormData();
      formdata.append("title", values.title);
      formdata.append("designation", values.designation);
      formdata.append("description", values.description);
      formdata.append("isActive", values.isActive);
      if (checkImagePhoto) {
        formdata.append("image", document.getElementById("image").files[0]);
      }

      updateTestimonialMaster(_id, formdata)
        .then((res) => {
            
          setValues(initialState);
          setUpdateForm(false);
          setShowForm(false);
          setCheckImagePhoto(false);
          setPhotoAdd("");
          fetchUsers();
          setIsSubmit(false);
          toast.success("Testimonial updated successfully");
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const validate = (values) => {
    const errors = {};
    if (!values.title) {
      errors.title = "Title is required";
      setErrTitle(true);
    }
    if (!values.designation) {
      errors.designation = "Designation is required";
      setErrDesignation(true);
    }
    if (!values.description) {
      errors.description = "Description is required";
      setErrDescription(true);
    }
    if (!values.image && !checkImagePhoto) {
      errors.image = "Image is required";
      setErrImage(true);
    }

    setErrTitle(false);
    setErrDesignation(false);
    setErrDescription(false);
    setErrImage(false);
    return errors;
  };

  const validTitle = errTitle && isSubmit ? "form-control is-invalid" : "form-control";
  const validDesignation = errDesignation && isSubmit ? "form-control is-invalid" : "form-control";
  const validDescription = errDescription && isSubmit ? "form-control is-invalid" : "form-control";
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
      name: <span className="font-weight-bold fs-13">Designation</span>,
      selector: (row) => row.designation,
      sortable: true,
      sortField: "designation",
      minWidth: "150px",
    },
    {
      name: <span className="font-weight-bold fs-13">Description</span>,
      selector: (row) => row.description.length > 50 ? row.description.substring(0, 50) + "..." : row.description,
      sortable: true,
      sortField: "description",
      minWidth: "250px",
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
      name: <span className="font-weight-bold fs-13">Status</span>,
      selector: (row) => (
        <span className={`badge ${row.isActive ? "badge-success" : "badge-danger"}`}>
          {row.isActive ? "Active" : "Inactive"}
        </span>
      ),
      sortable: true,
      sortField: "isActive",
      minWidth: "100px",
    },
    {
      name: <span className="font-weight-bold fs-13">Action</span>,
      selector: (row) => {
        return (
          <React.Fragment>
            <div className="d-flex gap-2">
              <div className="edit">
                <button
                  className="btn btn-sm btn-info edit-item-btn"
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

  document.title = "Testimonial Master | Startup Fest Gujarat";

  return (
    <React.Fragment>
      <div className="page-content">
        <Container fluid>
          <Breadcrumbs title="Testimonials" breadcrumbItem="Testimonial Master" />
          {!showForm && (
            <Row>
              <Col xs="12">
                <Card>
                  <CardHeader>
                    <Row className="g-3">
                      <Col md={3}>
                        <div className="search-box">
                          <Input
                            type="text"
                            className="form-control search"
                            placeholder="Search for testimonial..."
                            value={query}
                            onChange={handleFilter}
                          />
                          <i className="ri-search-line search-icon"></i>
                        </div>
                      </Col>
                      <Col className="col-md-auto ms-auto">
                        <div className="d-flex hastck">
                          <div className="d-flex gap-2 flex-wrap">
                            <Button
                              color="info"
                              className="add-btn"
                              onClick={() => {
                                setShowForm(true);
                                setIsSubmit(false);
                                setValues(initialState);
                                setCheckImagePhoto(false);
                                setPhotoAdd("");
                              }}
                            >
                              <i className="ri-add-line align-bottom me-1"></i>
                              Add
                            </Button>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </CardHeader>
                  <CardBody>
                    <div className="live-preview">
                      <div className="table-responsive">
                        <DataTable
                          columns={columns}
                          data={testimonialList}
                          progressPending={loading}
                          sortServer
                          onSort={handleSort}
                          pagination
                          paginationServer
                          paginationTotalRows={totalRows}
                          paginationDefaultPage={pageNo + 1}
                          onChangeRowsPerPage={handlePerRowsChange}
                          onChangePage={handlePageChange}
                          paginationRowsPerPageOptions={[10, 50, 100, totalRows]}
                        />
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}

          {showForm && (
            <Row>
              <Col>
                <Card>
                  <CardHeader>
                    <div className="d-flex">
                      <div className="flex-shrink-0 me-3">
                        <div className="avatar-sm">
                          <div className="avatar-title rounded-circle bg-light text-primary fs-20">
                            <i className="ri-user-heart-fill"></i>
                          </div>
                        </div>
                      </div>
                      <div className="flex-grow-1">
                        <h5 className="card-title">
                          {!updateForm ? "Add Testimonial" : "Update Testimonial"}
                        </h5>
                      </div>
                    </div>
                  </CardHeader>
                  <CardBody>
                    <div className="live-preview">
                      <Form>
                        <Row>
                          <Col md="6">
                            <div className="mb-3">
                              <Label htmlFor="title" className="form-label">
                                Title <span style={{ color: "red" }}>*</span>
                              </Label>
                              <Input
                                name="title"
                                placeholder="Enter title"
                                type="text"
                                className={validTitle}
                                value={title}
                                onChange={handleChange}
                              />
                              {isSubmit && <FormFeedback type="invalid">{formErrors.title}</FormFeedback>}
                            </div>
                          </Col>
                          <Col md="6">
                            <div className="mb-3">
                              <Label htmlFor="designation" className="form-label">
                                Designation <span style={{ color: "red" }}>*</span>
                              </Label>
                              <Input
                                name="designation"
                                placeholder="Enter designation"
                                type="text"
                                className={validDesignation}
                                value={designation}
                                onChange={handleChange}
                              />
                              {isSubmit && <FormFeedback type="invalid">{formErrors.designation}</FormFeedback>}
                            </div>
                          </Col>
                        </Row>

                        <Row>
                          <Col md="12">
                            <div className="mb-3">
                              <Label htmlFor="description" className="form-label">
                                Description <span style={{ color: "red" }}>*</span>
                              </Label>
                              <Input
                                name="description"
                                placeholder="Enter description"
                                type="textarea"
                                rows={4}
                                className={validDescription}
                                value={description}
                                onChange={handleChange}
                              />
                              {isSubmit && <FormFeedback type="invalid">{formErrors.description}</FormFeedback>}
                            </div>
                          </Col>
                        </Row>

                        <Row>
                          <Col md="6">
                            <div className="mb-3">
                              <Label htmlFor="image" className="form-label">
                                Image <span style={{ color: "red" }}>*</span>
                              </Label>
                              <Input
                                id="image"
                                name="image"
                                type="file"
                                accept="image/*"
                                className={validImage}
                                onChange={PhotoUpload}
                              />
                              {isSubmit && <FormFeedback type="invalid">{formErrors.image}</FormFeedback>}
                              <div className="invalid-feedback">Please select an image.</div>
                            </div>
                          </Col>
                          <Col md="6">
                            <div className="mb-3">
                              <Label htmlFor="isActive" className="form-label">
                                Status
                              </Label>
                              <Input
                                name="isActive"
                                type="select"
                                className="form-control"
                                value={isActive}
                                onChange={handleChange}
                              >
                                <option value={true}>Active</option>
                                <option value={false}>Inactive</option>
                              </Input>
                            </div>
                          </Col>
                        </Row>

                        {(checkImagePhoto || image) && (
                          <Row>
                            <Col md="6">
                              <div className="mb-3">
                                <Label className="form-label">Image Preview</Label>
                                <div>
                                  <img
                                    className="rounded me-2"
                                    alt="preview"
                                    width="100"
                                    height="100"
                                    src={
                                      checkImagePhoto
                                        ? photoAdd
                                        : `${process.env.REACT_APP_API_URL}/${image}`
                                    }
                                    style={{ objectFit: "cover" }}
                                  />
                                </div>
                              </div>
                            </Col>
                          </Row>
                        )}

                        <div className="text-end">
                          <Button
                            type="button"
                            color="secondary"
                            className="me-2"
                            onClick={handleSubmitCancel}
                          >
                            Cancel
                          </Button>
                          {!updateForm ? (
                            <Button type="submit" color="success" onClick={handleClick}>
                              Add
                            </Button>
                          ) : (
                            <Button type="submit" color="success" onClick={handleUpdate}>
                              Update
                            </Button>
                          )}
                        </div>
                      </Form>
                    </div>
                  </CardBody>
                </Card>
              </Col>
            </Row>
          )}
        </Container>
      </div>

      {/* Delete Modal */}
      <Modal isOpen={modal_delete} toggle={tog_delete} centered>
        <ModalHeader className="bg-light p-3" toggle={tog_delete}>
          Delete Record
        </ModalHeader>
        <ModalBody>
          <div className="mt-2 text-center">
            <lord-icon
              src="https://cdn.lordicon.com/gsqxdxog.json"
              trigger="loop"
              colors="primary:#f7b84b,secondary:#f06548"
              style={{ width: "100px", height: "100px" }}
            ></lord-icon>
            <div className="mt-4 pt-2 fs-15 mx-4 mx-sm-5">
              <h4>Are you Sure?</h4>
              <p className="text-muted mx-4 mb-0">
                Are you sure you want to remove this testimonial?
              </p>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="danger" onClick={handleDelete}>
            Yes! Delete It
          </Button>
          <Button color="secondary" onClick={tog_delete}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>
    </React.Fragment>
  );
};

export default TestimonialMaster;