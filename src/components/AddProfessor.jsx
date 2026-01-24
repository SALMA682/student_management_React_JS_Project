import { useState } from "react";

const API_BASE_URL = "http://localhost:5000/api"; // adapte si besoin

const AddProfessor = ({ onProfessorAdded }) => {
    const [formData, setFormData] = useState({
        firstname: "",
        lastname: "",
        email: "",
        phone: "",
        specialization: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(`${API_BASE_URL}/professors`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Erreur lors de l'ajout");
            }

            setSuccess("Professeur ajouté avec succès ✅");
            setFormData({
                firstname: "",
                lastname: "",
                email: "",
                phone: "",
                specialization: "",
            });

            // optionnel : rafraîchir la liste des profs
            if (onProfessorAdded) {
                onProfessorAdded(data);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card">
            <h3>Ajouter un professeur</h3>

            {error && <p style={{ color: "red" }}>{error}</p>}
            {success && <p style={{ color: "green" }}>{success}</p>}

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="firstname"
                    placeholder="Prénom"
                    value={formData.firstname}
                    onChange={handleChange}
                    required
                />

                <input
                    type="text"
                    name="lastname"
                    placeholder="Nom"
                    value={formData.lastname}
                    onChange={handleChange}
                    required
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="text"
                    name="phone"
                    placeholder="Téléphone"
                    value={formData.phone}
                    onChange={handleChange}
                />

                <input
                    type="text"
                    name="specialization"
                    placeholder="Spécialisation"
                    value={formData.specialization}
                    onChange={handleChange}
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Ajout..." : "Ajouter"}
                </button>
            </form>
        </div>
    );
};

export default AddProfessor;
