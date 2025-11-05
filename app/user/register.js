import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { AppContext } from "../../hook/Appcontext";
import UserService from "../../service/UserService";

export default function Register() {
  const router = useRouter();
  const { login } = useContext(AppContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) setAvatar(result.assets[0]);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Quyền bị từ chối", "Vui lòng cho phép truy cập camera.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled) setAvatar(result.assets[0]);
  };

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin bắt buộc");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("email", email);
    formData.append("password", password);
    if (phone) formData.append("phone", phone);
    if (address) formData.append("address", address);

    if (avatar) {
      const localUri = avatar.uri;
      const filename = localUri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : `image`;

      formData.append("avatar", {
        uri: localUri,
        name: filename,
        type,
      });
    }

    setLoading(true);
    try {
      const res = await UserService.register(formData);
      await login(res.user, res.token);
      router.replace("/");
    } catch (err) {
      Alert.alert(
        "Lỗi đăng ký",
        err?.response?.data?.message || "Có lỗi xảy ra"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Đăng ký</Text>

        <View style={styles.avatarWrapper}>
          <TouchableOpacity style={styles.avatarPicker} onPress={pickImage}>
            {avatar ? (
              <Image source={{ uri: avatar.uri }} style={styles.avatar} />
            ) : (
              <Text style={styles.avatarText}>Chọn ảnh đại diện</Text>
            )}
          </TouchableOpacity>

          <View style={styles.avatarButtons}>
            <TouchableOpacity style={styles.avatarButton} onPress={pickImage}>
              <Text style={styles.avatarButtonText}>Chọn ảnh</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.avatarButton} onPress={takePhoto}>
              <Text style={styles.avatarButtonText}>Chụp ảnh</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TextInput
          placeholder="Họ và tên"
          value={name}
          onChangeText={setName}
          style={styles.input}
        />
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          placeholder="Số điện thoại"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
          keyboardType="phone-pad"
        />
        <TextInput
          placeholder="Địa chỉ"
          value={address}
          onChangeText={setAddress}
          style={styles.input}
        />
        <TextInput
          placeholder="Mật khẩu"
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.registerButtonText}>
            {loading ? "Đang xử lý..." : "Đăng ký"}
          </Text>
        </TouchableOpacity>

        {/* ⚡ Link sang trang đăng nhập */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Đã có tài khoản?</Text>
          <TouchableOpacity onPress={() => router.push("/user/login")}>
            <Text style={styles.loginLink}> Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 50,
    backgroundColor: "#f5f7fa",
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 30,
    textAlign: "center",
    color: "#4c6ef5",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 14,
    marginBottom: 15,
    borderRadius: 12,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    fontSize: 16,
  },
  avatarWrapper: { alignItems: "center", marginBottom: 25 },
  avatarPicker: {
    alignItems: "center",
    justifyContent: "center",
    width: 120,
    height: 120,
    borderWidth: 2,
    borderColor: "#4c6ef5",
    borderRadius: 60,
    backgroundColor: "#eef2ff",
    marginBottom: 10,
    overflow: "hidden",
  },
  avatarText: { color: "#4c6ef5", fontWeight: "600" },
  avatar: { width: 120, height: 120, borderRadius: 60 },
  avatarButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: 240,
  },
  avatarButton: {
    flex: 1,
    marginHorizontal: 5,
    backgroundColor: "#4c6ef5",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  avatarButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  registerButton: {
    backgroundColor: "#4c6ef5",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 15,
  },
  registerButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  footerText: {
    fontSize: 15,
    color: "#444",
  },
  loginLink: {
    fontSize: 15,
    fontWeight: "600",
    color: "#4c6ef5",
  },
});
