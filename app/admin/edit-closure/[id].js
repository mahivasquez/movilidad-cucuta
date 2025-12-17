import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Animated,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { db } from "../../../src/services/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import * as ImagePicker from "expo-image-picker";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

export default function EditClosure() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [report, setReport] = useState(null);
  const [description, setDescription] = useState("");
  const [type, setType] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const snackbarAnim = useRef(new Animated.Value(0)).current;

  const storage = getStorage();

  // 📥 Cargar datos del cierre
  useEffect(() => {
    const fetchData = async () => {
      try {
        const ref = doc(db, "reports", id);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          setReport(data);
          setDescription(data.description || "");
          setType(data.type || "");
          setLatitude(String(data.latitude || ""));
          setLongitude(String(data.longitude || ""));
          setImageUrl(data.imageUrl || "");
        } else {
          Alert.alert("Error", "El reporte no existe");
          router.back();
        }
      } catch (e) {
        console.error(e);
        Alert.alert("Error", "No se pudo cargar el reporte");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // 📸 Elegir nueva imagen opcional
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUrl(result.assets[0].uri);
    }
  };

  // 💾 Guardar cambios
  const handleSave = async () => {
    if (!description || !type || !latitude || !longitude) {
      Alert.alert("Campos incompletos", "Todos los campos son obligatorios.");
      return;
    }

    setLoading(true);

    try {
      let finalImageUrl = imageUrl;

      // 🔼 Si la imagen fue cambiada (uri local), subirla
      if (imageUrl && imageUrl.startsWith("file://")) {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const fileRef = ref(storage, `reports/${id}.jpg`);
        await uploadBytes(fileRef, blob);
        finalImageUrl = await getDownloadURL(fileRef);
      }

      await updateDoc(doc(db, "reports", id), {
        description,
        type,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        imageUrl: finalImageUrl,
      });

      // ✅ Mostrar snackbar
      showSuccessSnackbar("Cierre actualizado correctamente");

      // Regresar al mapa luego de 2.5 segundos
      setTimeout(() => router.back(), 2500);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "No se pudo actualizar el cierre.");
    } finally {
      setLoading(false);
    }
  };

  // 🧩 Mostrar Snackbar animado
  const showSuccessSnackbar = (message) => {
    setShowSnackbar(message);
    Animated.timing(snackbarAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(snackbarAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => setShowSnackbar(false));
      }, 2000);
    });
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Editar cierre vial</Text>

      <TextInput
        style={styles.input}
        placeholder="Tipo (obra, accidente, evento, emergencia)"
        value={type}
        onChangeText={setType}
      />

      <TextInput
        style={styles.input}
        placeholder="Descripción"
        value={description}
        onChangeText={setDescription}
      />

      <TextInput
        style={styles.input}
        placeholder="Latitud"
        keyboardType="numeric"
        value={latitude}
        onChangeText={setLatitude}
      />

      <TextInput
        style={styles.input}
        placeholder="Longitud"
        keyboardType="numeric"
        value={longitude}
        onChangeText={setLongitude}
      />

      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      ) : null}

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>📷 Cambiar imagen</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#007AFF" }]}
        onPress={handleSave}
      >
        <Text style={styles.buttonText}>💾 Guardar cambios</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#ccc" }]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>↩ Cancelar</Text>
      </TouchableOpacity>

      {/* ✅ Snackbar visual */}
      {showSnackbar && (
        <Animated.View
          style={[
            styles.snackbar,
            {
              opacity: snackbarAnim,
              transform: [
                {
                  translateY: snackbarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.snackbarText}>{showSnackbar}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  image: {
    width: "100%",
    height: 180,
    borderRadius: 8,
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#0066FF",
    padding: 12,
    borderRadius: 8,
    marginVertical: 5,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
  snackbar: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#333",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 15,
    elevation: 4,
  },
  snackbarText: {
    color: "white",
    textAlign: "center",
    fontWeight: "600",
  },
});
