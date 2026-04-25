import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, TextInput, StyleSheet,
  TouchableOpacity, Image, Alert,
  ActivityIndicator, Animated,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

// ✅ Solo estos imports de lógica
import { cierreService, authService } from "../../../src/di/container";
import { actualizarCierreDTO }        from "../../../src/application/dto/CierreDTO";
import { Cierre }                     from "../../../src/domain/models/Cierre";

export default function EditClosure() {
  const { id }   = useLocalSearchParams();
  const router   = useRouter();

  const [usuario,     setUsuario]     = useState(null);
  const [descripcion, setDescripcion] = useState("");
  const [tipo,        setTipo]        = useState("");
  const [latitude,    setLatitude]    = useState("");
  const [longitude,   setLongitude]   = useState("");
  const [imageUrl,    setImageUrl]    = useState("");
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);

  const snackbarAnim = useRef(new Animated.Value(0)).current;
  const [snackbarMsg, setSnackbarMsg] = useState(null);

  // ── Cargar usuario ────────────────────────────────────────
  useEffect(() => {
    const unsub = authService.escucharCambiosDeAuth(setUsuario);
    return unsub;
  }, []);

  // ── Cargar datos del cierre ───────────────────────────────
  // Antes: getDoc(doc(db, "reports", id)) directo en la pantalla
  // Ahora: cierreService.obtenerCierrePorId(id)
  useEffect(() => {
    const fetchCierre = async () => {
      try {
        const cierre = await cierreService.obtenerCierrePorId(id);
        setDescripcion(cierre.descripcion  || "");
        setTipo(cierre.tipo                || "");
        setLatitude(String(cierre.latitude  || ""));
        setLongitude(String(cierre.longitude || ""));
        setImageUrl(cierre.imageUrl         || "");
      } catch (error) {
        Alert.alert("Error", error.message);
        router.back();
      } finally {
        setLoading(false);
      }
    };
    fetchCierre();
  }, [id]);

  // ── Elegir imagen de galería ──────────────────────────────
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

  // ── Guardar cambios ───────────────────────────────────────
  // Antes: uploadBytes + updateDoc directo en la pantalla
  // Ahora: cierreService.actualizarCierre(id, dto)
  //        Si imageUri empieza en file:// el caso de uso la sube a Storage
  const handleSave = async () => {
    try {
      setSaving(true);

      const dto = actualizarCierreDTO({
        descripcion,
        tipo,
        latitude,
        longitude,
        // Solo pasa imageUri si cambió (uri local), si no la deja igual
        imageUri: imageUrl.startsWith("file://") ? imageUrl : undefined,
      });

      await cierreService.actualizarCierre(id, dto);
      mostrarSnackbar("✅ Cierre actualizado correctamente");
      setTimeout(() => router.back(), 2500);
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Snackbar animado ──────────────────────────────────────
  const mostrarSnackbar = (mensaje) => {
    setSnackbarMsg(mensaje);
    Animated.timing(snackbarAnim, {
      toValue: 1, duration: 300, useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(snackbarAnim, {
          toValue: 0, duration: 300, useNativeDriver: true,
        }).start(() => setSnackbarMsg(null));
      }, 2000);
    });
  };

  // ── Guards ────────────────────────────────────────────────
  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  if (!usuario?.esAdmin()) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.sinPermiso}>🚫 No autorizado</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Editar cierre vial</Text>

      {/* Tipo — antes TextInput libre, ahora botones del modelo */}
      <Text style={styles.label}>Tipo de cierre:</Text>
      <View style={styles.typeRow}>
        {Cierre.TIPOS.map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTipo(t)}
            style={[styles.typeButton, tipo === t && styles.typeButtonActive]}
          >
            <Text style={styles.typeText}>
              {Cierre.ICONOS[t]} {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Descripción"
        value={descripcion}
        onChangeText={setDescripcion}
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
        <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
      ) : null}

      <TouchableOpacity style={styles.button} onPress={pickImage}>
        <Text style={styles.buttonText}>📷 Cambiar imagen</Text>
      </TouchableOpacity>

      {saving ? (
        <ActivityIndicator size="large" style={{ marginTop: 15 }} />
      ) : (
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "#007AFF" }]}
          onPress={handleSave}
        >
          <Text style={styles.buttonText}>💾 Guardar cambios</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#ccc" }]}
        onPress={() => router.back()}
      >
        <Text style={styles.buttonText}>↩ Cancelar</Text>
      </TouchableOpacity>

      {/* Snackbar */}
      {snackbarMsg && (
        <Animated.View
          style={[
            styles.snackbar,
            {
              opacity: snackbarAnim,
              transform: [{
                translateY: snackbarAnim.interpolate({
                  inputRange:  [0, 1],
                  outputRange: [50, 0],
                }),
              }],
            },
          ]}
        >
          <Text style={styles.snackbarText}>{snackbarMsg}</Text>
        </Animated.View>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1, padding: 20, backgroundColor: "#fff" },
  centrado:          { flex: 1, justifyContent: "center", alignItems: "center" },
  sinPermiso:        { fontSize: 16, color: "#FF3B30" },
  title:             { fontSize: 22, fontWeight: "bold", marginBottom: 15 },
  label:             { fontWeight: "bold", marginBottom: 6 },
  typeRow:           { flexDirection: "row", flexWrap: "wrap", marginBottom: 10 },
  typeButton:        { padding: 6, borderRadius: 6, backgroundColor: "#ddd", margin: 4 },
  typeButtonActive:  { backgroundColor: "#007AFF" },
  typeText:          { color: "#000" },
  input:             { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, marginBottom: 10 },
  image:             { width: "100%", height: 180, borderRadius: 8, marginBottom: 10 },
  button:            { backgroundColor: "#0066FF", padding: 12, borderRadius: 8, marginVertical: 5 },
  buttonText:        { color: "white", fontWeight: "bold", textAlign: "center" },
  snackbar:          { position: "absolute", bottom: 20, left: 20, right: 20, backgroundColor: "#333", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 15, elevation: 4 },
  snackbarText:      { color: "white", textAlign: "center", fontWeight: "600" },
});