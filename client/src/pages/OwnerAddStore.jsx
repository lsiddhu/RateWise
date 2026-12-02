import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Plus, Store } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import toast from "react-hot-toast";
import api from "../services/api";

const storeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter a shop name with at least 2 characters")
    .max(120, "Shop name must be 120 characters or fewer"),
  email: z.string().email("Enter a valid contact email"),
  address: z
    .string()
    .trim()
    .min(1, "Enter the shop address")
    .max(400, "Address must be 400 characters or fewer"),
});

export default function OwnerAddStore() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(storeSchema),
    defaultValues: { name: "", email: "", address: "" },
  });

  async function submit(values) {
    try {
      await api.post("/owner/stores", values);
      toast.success("Your shop was added");
      navigate("/stores");
    } catch (error) {
      toast.error(error);
    }
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span /> STORE OWNER
          </div>
          <h1>Add a new shop</h1>
          <p>Add your business to RateWise to start receiving customer ratings.</p>
        </div>
        <Link to="/owner" className="outline-btn">
          <ArrowLeft size={15} /> Back to overview
        </Link>
      </div>

      <form
        className="panel settings-card owner-store-form"
        onSubmit={handleSubmit(submit)}
        noValidate
      >
        <div className="panel-heading">
          <div className="settings-title-icon">
            <Store size={18} />
            <div>
              <h3>Shop information</h3>
              <p>These details will appear in the store directory.</p>
            </div>
          </div>
        </div>

        <label>
          Shop name
          <input
            {...register("name")}
            maxLength={120}
            placeholder="e.g. Juniper Market"
          />
          {errors.name && <small className="field-error">{errors.name.message}</small>}
        </label>

        <label>
          Contact email
          <input {...register("email")} type="email" placeholder="hello@yourshop.com" />
          {errors.email && (
            <small className="field-error">{errors.email.message}</small>
          )}
        </label>

        <label>
          Shop address
          <textarea
            {...register("address")}
            rows={3}
            maxLength={400}
            placeholder="Street, city, and postal code"
          />
          {errors.address && (
            <small className="field-error">{errors.address.message}</small>
          )}
        </label>

        <div className="owner-form-footer">
          <span>You will be assigned as the owner of this shop.</span>
          <button className="primary-btn" disabled={isSubmitting}>
            <Plus size={16} /> {isSubmitting ? "Adding shop..." : "Add shop"}
          </button>
        </div>
      </form>
    </>
  );
}
