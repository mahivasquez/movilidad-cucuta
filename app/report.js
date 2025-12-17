import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { auth, db } from "../src/services/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import * as Location from "expo-location";
import { Camera, CameraType } from "expo-camera";
import { uploadImage } from "../src/services/storage";

export default function ReportScreen() {
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(null);
  const [cameraRef, setCameraRef] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [sending, setSending] = useState(false);

  // Solicitar permisos GPS + Cámara
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa tu ubicación para reportar cierres");
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);

      const cameraStatus = await Camera.requestCameraPermissionsAsync();
      setHasCameraPermission(cameraStatus.status === "granted");
    })();
  }, []);

  // Enviar reporte
  const handleSubmit = async () => {
    if (!description.trim()) {
      Alert.alert("Falta información", "Debes escribir una descripción del cierre.");
      return;
    }

    if (!location) {
      Alert.alert("Error", "No se pudo obtener tu ubicación.");
      return;
    }

    if (!photo) {
      Alert.alert("Foto requerida", "Debes tomar una foto como evidencia.");
      return;
    }

    try {
      setSending(true);

      // Subir foto a Firebase Storage
      const filePath = `cierres/${auth.currentUser.uid}_${Date.now()}.jpg`;
      const imageUrl = await uploadImage(photo, filePath);

      // Guardar reporte en Firestore
      await addDoc(collection(db, "reports"), {
        uid: auth.currentUser.uid,
        description,
        latitude: location.latitude,
        longitude: location.longitude,
        status: "pending",
        imageUrl: imageUrl,
        createdAt: serverTimestamp(),
      });

      Alert.alert("✅ Reporte enviado", "Tu reporte será verificado por un administrador.");
      
      setDescription("");
      setPhoto(null);
      setSending(false);
    } catch (e) {
      Alert.alert("Error", e.message);
      setSending(false);
    }
  };

  // Vista cámara
  if (showCamera && hasCameraPermission) {
    return (
      <Camera style={{ flex: 1 }} type={CameraType.back} ref={setCameraRef}>
        <View style={{ flex: 1, justifyContent: "flex-end", marginBottom: 20 }}>
          <Button
            title="📸 Capturar"
            onPress={async () => {
              if (cameraRef) {
                const pic = await cameraRef.takePictureAsync();
                setPhoto(pic.uri);
                setShowCamera(false);
              }
            }}
          />
          <Button title="Cancelar" color="red" onPress={() => setShowCamera(false)} />
        </View>
      </Camera>
    );
  }

  // Vista del formulario
  if (!location) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reportar cierre vial</Text>

      <TextInput
        placeholder="Descripción del cierre (ej: obra, accidente...)"
        style={styles.input}
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <Button title="📸 Tomar foto" onPress={() => setShowCamera(true)} />

      {photo && <Text style={{ marginVertical: 8 }}>✅ Foto capturada</Text>}

      {sending ? (
        <ActivityIndicator size="large" style={{ marginTop: 15 }} />
      ) : (
        <Button title="Enviar reporte" onPress={handleSubmit} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 50 },
  title: { fontSize: 20, marginBottom: 20, fontWeight: "bold" },
  input: {
    borderWidth: 1,
    padding: 10,
    marginBottom: 15,
    height: 100,
    textAlignVertical: "top",
    borderRadius: 8,
  },
});
