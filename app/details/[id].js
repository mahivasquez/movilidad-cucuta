import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Image, ActivityIndicator, TouchableOpacity, Alert, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { doc, getDoc, deleteDoc } from "firebase/firestore";
import { db, auth } from "../../src/services/firebase";

export default function ReportDetails() {
  const { id } = useLocalSearchParams(); // 📦 ID dinámico de la URL
  const router = useRouter();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const user = auth.currentUser;
  const isAdmin = user?.email === "admin@tudominio.com";

  // 🔹 Obtener el reporte desde Firestore
  useEffect(() => {
    const fetchReport = async () => {
      try {
        const ref = doc(db, "reports", id);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setReport(snap.data());
        } else {
          Alert.alert("Error", "No se encontró el reporte.");
          router.back();
        }
      } catch (error) {
        console.error("Error cargando detalle:", error);
        Alert.alert("Error", "No se pudo cargar el reporte.");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [id]);

  // 🔻 Función para eliminar (solo admin)
  const handleDelete = async () => {
    Alert.alert("Confirmar eliminación", "¿Seguro que deseas eliminar este cierre?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "reports", id));
            Alert.alert("Eliminado", "El cierre fue eliminado con éxito.");
            router.back();
          } catch (error) {
            console.error(error);
            Alert.alert("Error", "No se pudo eliminar el cierre.");
          }
        },
      },
    ]);
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🚧 Detalle del Cierre</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Tipo:</Text>
        <Text style={styles.value}>{report.type?.toUpperCase()}</Text>

        <Text style={styles.label}>Descripción:</Text>
        <Text style={styles.value}>{report.description || "Sin descripción"}</Text>

        {report.createdByAdmin && (
          <Text style={[styles.value, { color: "green" }]}>Oficial ✅</Text>
        )}

        {report.imageUrl ? (
          <Image source={{ uri: report.imageUrl }} style={styles.image} resizeMode="cover" />
        ) : (
          <Text style={{ color: "#666", marginTop: 10 }}>Sin imagen adjunta</Text>
        )}

        <Text style={styles.label}>Estado:</Text>
        <Text style={styles.value}>{report.status}</Text>

        <Text style={styles.label}>Fecha:</Text>
        <Text style={styles.value}>
          {report.createdAt
            ? new Date(report.createdAt.seconds * 1000).toLocaleString()
            : "No disponible"}
        </Text>

        <Text style={styles.label}>Reportado por:</Text>
        <Text style={styles.value}>{report.userEmail || "Anónimo"}</Text>
      </View>

      {/* 🔧 Botón para eliminar si es admin */}
      {isAdmin && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteText}>🗑️ Eliminar cierre</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>⬅ Volver</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 2,
    padding: 20,
    backgroundColor: "#F8FAFF",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#007AFF",
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    marginBottom: 20,
  },
  label: {
    fontWeight: "bold",
    color: "#333",
    marginTop: 8,
  },
  value: {
    color: "#555",
    fontSize: 15,
  },
  image: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginTop: 10,
  },
  deleteButton: {
    backgroundColor: "#FF3B30",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  backButton: {
    marginTop: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#007AFF",
  },
  backText: {
    color: "white",
    fontWeight: "bold",
  },
});
