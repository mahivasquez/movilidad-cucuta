import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, Image, ActivityIndicator,
  TouchableOpacity, Alert, ScrollView,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

// ✅ Solo estos imports de lógica
import { cierreService, authService } from "../../src/di/container";

export default function ReportDetails() {
  const { id }   = useLocalSearchParams();
  const router   = useRouter();

  const [cierre,   setCierre]  = useState(null);
  const [usuario,  setUsuario] = useState(null);
  const [loading,  setLoading] = useState(true);

  // ── Cargar usuario actual ─────────────────────────────────
  // Antes: const isAdmin = user?.email === "admin@tudominio.com"
  // Ahora: escucha el objeto Usuario con su método esAdmin()
  useEffect(() => {
    const unsub = authService.escucharCambiosDeAuth(setUsuario);
    return unsub;
  }, []);

  // ── Cargar cierre por ID ──────────────────────────────────
  // Antes: getDoc(doc(db, "reports", id)) directo en la pantalla
  // Ahora: cierreService.obtenerCierrePorId(id)
  useEffect(() => {
    const fetchCierre = async () => {
      try {
        const data = await cierreService.obtenerCierrePorId(id);
        setCierre(data);
      } catch (error) {
        // CierreNoEncontradoException tiene mensaje legible
        Alert.alert("Error", error.message);
        router.back();
      } finally {
        setLoading(false);
      }
    };
    fetchCierre();
  }, [id]);

  // ── Eliminar cierre ───────────────────────────────────────
  // Antes: deleteDoc(doc(db, "reports", id)) directo en la pantalla
  // Ahora: cierreService.eliminarCierre(id)
  const handleDelete = () => {
    Alert.alert(
      "Confirmar eliminación",
      "¿Seguro que deseas eliminar este cierre?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await cierreService.eliminarCierre(id);
              Alert.alert("Eliminado", "El cierre fue eliminado con éxito.");
              router.back();
            } catch (error) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🚧 Detalle del Cierre</Text>

      <View style={styles.card}>

        <Text style={styles.label}>Tipo:</Text>
        <Text style={styles.value}>{cierre.tipo?.toUpperCase()}</Text>

        <Text style={styles.label}>Descripción:</Text>
        <Text style={styles.value}>{cierre.descripcion || "Sin descripción"}</Text>

        {/* Antes: report.createdByAdmin directo */}
        {/* Ahora: método del modelo              */}
        {cierre.esOficial() && (
          <Text style={[styles.value, { color: "green" }]}>Oficial ✅</Text>
        )}

        {cierre.imageUrl ? (
          <Image
            source={{ uri: cierre.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <Text style={{ color: "#666", marginTop: 10 }}>Sin imagen adjunta</Text>
        )}

        <Text style={styles.label}>Estado:</Text>
        <Text style={styles.value}>{cierre.status}</Text>

        <Text style={styles.label}>Fecha:</Text>
        {/* Antes: new Date(report.createdAt.seconds * 1000).toLocaleString() manual */}
        {/* Ahora: propiedad calculada del modelo */}
        <Text style={styles.value}>{cierre.fechaFormateada}</Text>

        <Text style={styles.label}>Reportado por:</Text>
        <Text style={styles.value}>{cierre.uid || "Anónimo"}</Text>

      </View>

      {/* Antes: isAdmin donde isAdmin = user?.email === "admin@tudominio.com" */}
      {/* Ahora: usuario?.esAdmin() del modelo Usuario                         */}
      {usuario?.esAdmin() && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>🗑️ Eliminar cierre</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>⬅ Volver</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:    { flexGrow: 1, padding: 20, backgroundColor: "#F8FAFF" },
  title:        { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 20, color: "#007AFF" },
  card:         { backgroundColor: "white", borderRadius: 12, padding: 16, elevation: 3, marginBottom: 20 },
  label:        { fontWeight: "bold", color: "#333", marginTop: 8 },
  value:        { color: "#555", fontSize: 15 },
  image:        { width: "100%", height: 200, borderRadius: 8, marginTop: 10 },
  deleteButton: { backgroundColor: "#FF3B30", paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  deleteText:   { color: "white", fontWeight: "bold", fontSize: 16 },
  backButton:   { marginTop: 16, paddingVertical: 10, borderRadius: 8, alignItems: "center", backgroundColor: "#007AFF" },
  backText:     { color: "white", fontWeight: "bold" },
});