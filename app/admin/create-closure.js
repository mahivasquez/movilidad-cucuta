import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import * as Location from "expo-location";
import { addDoc, collection } from "firebase/firestore";
import { db, auth } from "../../src/services/firebase";
import { useRouter } from "expo-router";

const types = [
  { key: "obra", label: "🚧 Obra" },
  { key: "accidente", label: "❗ Accidente" },
  { key: "evento", label: "🎉 Evento" },
  { key: "emergencia", label: "⚠️ Emergencia" },
];

export default function CreateClosure() {
  const router = useRouter();
  const isAdmin = auth.currentUser?.email === "admin@tudominio.com";

  const [location, setLocation] = useState(null);
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [type, setType] = useState("obra");
  const [description, setDescription] = useState("");

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa la ubicación.");
        return;
      }
      let loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  if (!isAdmin) return <Text>No autorizado</Text>;
  if (!location) return null;

  const handleMapPress = (e) => {
    const coord = e.nativeEvent.coordinate;

    if (!startPoint) setStartPoint(coord);
    else if (!endPoint) setEndPoint(coord);
    else {
      setStartPoint(coord);
      setEndPoint(null);
    }
  };

  const saveClosure = async () => {
    if (!startPoint || !endPoint) {
      Alert.alert("Error", "Selecciona inicio y fin del cierre");
      return;
    }
    if (!description) {
      Alert.alert("Error", "Agrega una descripción");
      return;
    }

    await addDoc(collection(db, "reports"), {
      type,
      description,
      startLat: startPoint.latitude,
      startLng: startPoint.longitude,
      endLat: endPoint.latitude,
      endLng: endPoint.longitude,
      createdByAdmin: true,
      status: "approved",
      createdAt: new Date(),
    });

    Alert.alert("✅ Cierre oficial creado");
    router.back();
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        onPress={handleMapPress}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {startPoint && <Marker coordinate={startPoint} />}
        {endPoint && <Marker coordinate={endPoint} />}
        {startPoint && endPoint && (
          <Polyline
            coordinates={[startPoint, endPoint]}
            strokeWidth={6}
            strokeColor="orange"
          />
        )}
      </MapView>

      <View style={styles.bottomPanel}>
        <Text style={styles.label}>Tipo de cierre:</Text>
        <View style={styles.typeRow}>
          {types.map((t) => (
            <TouchableOpacity
              key={t.key}
              onPress={() => setType(t.key)}
              style={[styles.typeButton, type === t.key && styles.typeButtonActive]}
            >
              <Text style={styles.typeText}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          placeholder="Descripción del cierre..."
          value={description}
          onChangeText={setDescription}
          style={styles.input}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={saveClosure}>
          <Text style={styles.saveText}>💾 Guardar cierre</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bottomPanel: {
    backgroundColor: "#fff",
    padding: 10,
  },
  label: { fontWeight: "bold", marginBottom: 5 },
  typeRow: { flexDirection: "row", flexWrap: "wrap" },
  typeButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#ddd",
    margin: 4,
  },
  typeButtonActive: { backgroundColor: "#007AFF" },
  typeText: { color: "#000" },
  input: {
    borderWidth: 1,
    padding: 8,
    marginTop: 8,
    borderRadius: 6,
  },
  saveBtn: {
    backgroundColor: "#28A745",
    padding: 12,
    borderRadius: 6,
    marginTop: 10,
  },
  saveText: { textAlign: "center", color: "#fff", fontWeight: "bold" },
  cancelBtn: {
    backgroundColor: "#ccc",
    padding: 8,
    borderRadius: 6,
    marginTop: 6,
  },
  cancelText: { textAlign: "center" },
});
