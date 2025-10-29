<template>
  <Container title="Votre profile:">
    <div class="profile-image-container">
      <img
        v-if="profilePhotoUrl"
        :src="profilePhotoUrl"
        alt="Profile Photo"
        class="profile-image"
      />
    </div>

    <div class="profile-management">
      <div class="profile-info card">
        <form @submit.prevent="updateProfile">
          <div class="form-group">
            <label for="profile_photo">Photo de Profile</label>
            <input type="file" id="profile_photo" @change="handleFileChange" />
          </div>
          <div class="form-group">
            <label for="name">Name</label>
            <input type="text" id="name" v-model="profile.name" />
          </div>
          <div class="form-group">
            <label for="email">Email</label>
            <input type="email" id="email" v-model="profile.email" />
          </div>
          <button type="submit" class="btn">Modifier le Profile</button>
        </form>
      </div>

      <div class="profile-password card">
        <h2>Change Password</h2>
        <form @submit.prevent="updatePassword">
          <div class="form-group">
            <label for="current_password">Ancien mot de passe</label>
            <input
              type="password"
              id="current_password"
              v-model="password.current_password"
              required
            />
          </div>
          <div class="form-group">
            <label for="password">Nouveau mot de passe</label>
            <input
              type="password"
              id="password"
              v-model="password.password"
              required
            />
          </div>
          <div class="form-group">
            <label for="password_confirmation">Confirmer mot de passe</label>
            <input
              type="password"
              id="password_confirmation"
              v-model="password.password_confirmation"
              required
            />
          </div>
          <button type="submit" class="btn">
            Enregistrer le nouveau mot de passe
          </button>
        </form>
      </div>
    </div>
  </Container>
</template>

<script setup>
import Container from "@/components/Container/Container.vue";
import { ref, onMounted } from "vue";
import { Get, Post, Put, showMessage } from "../../http";

const profile = ref({
  name: "",
  email: "",
});

const password = ref({
  current_password: "",
  password: "",
  password_confirmation: "",
});

const profilePhoto = ref(null);
const profilePhotoUrl = ref(null); // Pour stocker l'URL de la photo de profil

const fetchProfile = async () => {
  try {
    const response = await Get({
      url: `/me`,
    });
    profile.value = response.data;
    profilePhotoUrl.value = response.data.profile_photo_url; 
  } catch (error) {
    console.error("Erreur lors de la récupération du profil:", error);
  }
};

const handleFileChange = (event) => {
  profilePhoto.value = event.target.files[0];
};
const updateProfile = async () => {
  try {
    const formData = new FormData();

    if (profilePhoto.value) {
      formData.append("profile_photo", profilePhoto.value);
    }

    formData.append("name", profile.value.name);
    formData.append("email", profile.value.email);

    const response = await Post({
      url: `/user/profile-information`,
      data: formData, 
    });

    if (response.status === 200) {
      showMessage("Profil mis à jour avec succès.", "success");

      if (profilePhoto.value) {
        const newPhotoUrl = response.data.profile_photo_url;

        if (newPhotoUrl !== profilePhotoUrl.value) {
          window.location.reload();
        }
      }
    } else {
      showMessage("Erreur lors de la mise à jour du profil.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la mise à jour du profil:",
      error.response?.data || error
    );
  }
};

const updatePassword = async () => {
  try {
    // console.log("Data being sent:", {
    //   current_password: password.value.current_password,
    //   password: password.value.password,
    //   password_confirmation: password.value.password_confirmation,
    // });

    if (
      !password.value.current_password ||
      !password.value.password ||
      !password.value.password_confirmation
    ) {
      showMessage("Tous les champs doivent être remplis.", "error");
      return;
    }

    if (password.value.password !== password.value.password_confirmation) {
      showMessage(
        "Le nouveau mot de passe et la confirmation ne correspondent pas.",
        "error"
      );
      return;
    }

    const response = await Post({
      url: `/user/password`,
      data: {
        current_password: password.value.current_password,
        password: password.value.password,
        password_confirmation: password.value.password_confirmation,
      },
    });

    if (response.status === 200) {
      showMessage("Mot de passe mis à jour avec succès.", "success");
    } else {
      showMessage("Erreur lors de la mise à jour du mot de passe.", "error");
    }
  } catch (error) {
    console.error(
      "Erreur lors de la mise à jour du mot de passe:",
      error.response?.data || error
    );

    if (error.response && error.response.data && error.response.data.errors) {
      const errors = error.response.data.errors;
      console.log("Erreurs de validation:", errors);

      Object.keys(errors).forEach((key) => {
        showMessage(errors[key][0], "error");
      });
    } else {
      showMessage("Une erreur inconnue s'est produite.", "error");
    }
  }
};

onMounted(() => {
  fetchProfile();
});
</script>
<style scoped>
.profile-management {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 600px;
    margin: auto;
}

.profile-image-container {
    display: flex;
    justify-content: center;
    margin-bottom: 20px;
}

.profile-image {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid #ccc;
}

.card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    padding: 20px;
    border: 1px solid #e0e0e0;
}

.form-group {
    margin-bottom: 15px;
}
label {
    font-weight: bold;
    margin-bottom: 5px;
    display: block;
    color: #333;
}

input[type="file"] {
    padding: 10px;
    height: 45px;
    border: 1px solid #ccc;
    border-radius: 4px;
    width: 100%;
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: border-color 0.3s;
}

  input {
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 4px;
      width: 100%;
      box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: border-color 0.3s;
  }
input:focus {
    border-color: #007bff;
    outline: none;
}

.btn {
    padding: 10px 15px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.3s;
}

.btn:hover {
    background-color: #0056b3;
}

.btn:disabled {
    background-color: #cccccc;
    cursor: not-allowed;
}
</style>
