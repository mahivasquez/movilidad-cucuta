import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, Button, StyleSheet,
  Alert, ActivityIndicator,
} from "react-native";
import * as Location from "expo-location";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";

// ✅ Solo estos imports de lógica
import { cierreService, authService } from "../src/di/container";
import { reportarCierreDTO }          from "../src/application/dto/CierreDTO";

export default function ReportScreen() {
  const router                          = useRouter();
  const [descripcion,   setDescripcion] = useState("");
  const [location,      setLocation]    = useState(null);
  const [photo,         setPhoto]       = useState(null);
  const [showCamera,    setShowCamera]  = useState(false);
  const [sending,       setSending]     = useState(false);
  const [cameraRef,     setCameraRef]   = useState(null);
  const [permission,    requestPermission] = useCameraPermissions();

  // ── Permisos de ubicación ────────────────────────────────
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Activa tu ubicación para reportar cierres");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc.coords);
    })();
  }, []);

  // ── Enviar reporte ───────────────────────────────────────
  const handleSubmit = async () => {
    if (!location) {
      Alert.alert("Error", "No se pudo obtener tu ubicación.");
      return;
    }

    try {
      setSending(true);

      const usuario = authService.obtenerUsuarioActual();

      // Construye el DTO con los datos de la pantalla
      // Las validaciones (descripción vacía, sin foto) las hace CierreUseCase
      // y lanza DomainException con mensajes legibles
      const dto = reportarCierreDTO({
        descripcion,
        latitude:  location.latitude,
        longitude: location.longitude,
        imageUri:  photo,
        uid:       usuario.uid,
      });

      await cierreService.reportarCierre(dto);

      Alert.alert("✅ Reporte enviado", "Tu reporte será verificado por un administrador.");
      setDescripcion("");
      setPhoto(null);
      router.back();
    } catch (error) {
      // DomainException ya tiene mensajes en español definidos en DomainException.js
      Alert.alert("Error", error.message);
    } finally {
      setSending(false);
    }
  };

  // ── Solicitar permiso de cámara ──────────────────────────
  const handleAbrirCamara = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert("Permiso requerido", "Activa el permiso de cámara.");
        return;
      }
    }
    setShowCamera(true);
  };

  // ── Vista cámara ─────────────────────────────────────────
  // ANTES — children dentro de CameraView
if (showCamera) {
  return (
    <CameraView style={{ flex: 1 }} ref={setCameraRef}>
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
    </CameraView>
  );
}

// DESPUÉS — botones fuera de CameraView con posición absoluta
if (showCamera) {
  return (
    <View style={{ flex: 1 }}>
      <CameraView style={{ flex: 1 }} ref={setCameraRef} />
      <View style={styles.cameraButtons}>
        <TouchableOpacity
          style={styles.captureBtn}
          onPress={async () => {
            if (cameraRef) {
              const pic = await cameraRef.takePictureAsync();
              setPhoto(pic.uri);
              setShowCamera(false);
            }
          }}
        >
          <Text style={styles.captureBtnText}>📸 Capturar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelBtn}
          onPress={() => setShowCamera(false)}
        >
          <Text style={styles.cancelBtnText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

  if (!location) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reportar cierre vial</Text>

      <TextInput
        placeholder="Descripción del cierre (ej: obra, accidente...)"
        style={styles.input}
        multiline
        value={descripcion}
        onChangeText={setDescripcion}
      />

      <Button title="📸 Tomar foto" onPress={handleAbrirCamara} />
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
  title:     { fontSize: 20, marginBottom: 20, fontWeight: "bold" },
  input:     { borderWidth: 1, padding: 10, marginBottom: 15, height: 100, textAlignVertical: "top", borderRadius: 8 },
  cameraButtons: {position:        "absolute",bottom:          30,
   left:            0, right:           0,flexDirection:   "row",justifyContent:  "space-around",
    paddingHorizontal: 20,},

captureBtn: {
  backgroundColor: "#0066FF",
  padding:         14,
  borderRadius:    30,
  flex:            1,
  marginRight:     8,
  alignItems:      "center",
},
captureBtnText: { color: "white", fontWeight: "bold", fontSize: 16 },
cancelBtn: { backgroundColor: "#FF3B30", padding:         14, borderRadius:    30, flex:            1, marginLeft:      8,alignItems:      "center",
},
cancelBtnText: { color: "white", fontWeight: "bold", fontSize: 16 },
});