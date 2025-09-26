import React, { useState } from 'react';
import { StyleSheet, Text, View, Button, Image, Platform, TouchableOpacity, ActivityIndicator ,Alert} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useClassification, EFFICIENTNET_V2_S } from 'react-native-executorch';

// A placeholder for a skeleton loading component
const SkeletonLoader = () => (
  <View style={styles.skeletonContainer}>
    <View style={styles.skeletonLabel} />
    <View style={styles.skeletonBar} />
  </View>
);

// A component to display a single prediction result with a progress bar
const PredictionResult = ({ label, confidence }) => {
  const confidencePercentage = (confidence * 100).toFixed(1);
  return (
    <View style={styles.resultItem}>
      <Text style={styles.resultLabel}>{label}</Text>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${confidencePercentage}%` }]} />
      </View>
      <Text style={styles.resultConfidence}>{confidencePercentage}%</Text>
    </View>
  );
};

// The main App component
export default function App() {
  const model = useClassification({ model: EFFICIENTNET_V2_S });
  const [selectedImage, setSelectedImage] = useState(null);
  const [predictions, setPredictions] = useState(null);

  /**
   * Function to open the device's image gallery and let the user pick an image.
   */
  const pickImageAsync = async () => {
    // Request permission to access the media library
    if (Platform.OS !== 'web') {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            alert('Sorry, we need camera roll permissions to make this work!');
            return;
        }
    }

    // Launch the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    } else {
      alert('You did not select any image.');
    }
  };

  /**
   * Function to simulate image classification.
   */
  const handleClassifyPress =  async() => {
    if(selectedImage){
    try {
  
    const classesWithProbabilities = await model.forward(selectedImage);

    // Extract three classes with the highest probabilities
    const topThreeClasses = Object.entries(classesWithProbabilities)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([label, score]) => ({ label, score }));

       setPredictions(topThreeClasses)
  } catch (error) {
    console.error(error);
  }
    }else{
    Alert.alert('No Image', 'Select the Image first', [
      {
        text: 'Cancel',
        onPress: () => console.log('Cancel Pressed'),
        style: 'cancel',
      },
      {text: 'OK', onPress: () => console.log('OK Pressed')},
    ]);

    }
 
}

  return (
    <View style={styles.container}>
      <Text style={styles.title}> Image Classifier</Text>
      
      <View style={styles.imageContainer}>
        {selectedImage ? (
          <Image source={{ uri: selectedImage }} style={styles.image} />
        ) : (
          <Text style={styles.placeholderText}>Select an image to classify</Text>
        )}
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.button} onPress={pickImageAsync}>
          <Text style={styles.buttonText}>Select Image</Text>
        </TouchableOpacity>
        {selectedImage && (
          <TouchableOpacity 
            style={[styles.button, styles.classifyButton]} 
            onPress={handleClassifyPress}
            disabled={model.isGenerating}
          >
            <Text style={styles.buttonText}>Classify</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.resultsContainer}>
        {model.isGenerating && (
          <>
            <SkeletonLoader />
            <SkeletonLoader />
            <SkeletonLoader />
          </>
        )}
        {predictions && !model.isGenerating && (
          <>
            <Text style={styles.resultsTitle}>Top 3 Results</Text>
            {predictions.map((p, index) => (
              <PredictionResult key={index} label={p.label} confidence={p.score} />
            ))}
          </>
        )}
      </View>
    </View>
  );
}

// Styles for the components
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212', // Dark background
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#E0E0E0',
    marginBottom: 20,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    resizeMode: 'contain',
  },
  placeholderText: {
    color: '#777',
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 25,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  classifyButton: {
    backgroundColor: '#10B981',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    width: '100%',
    marginTop: 10,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E0E0E0',
    marginBottom: 15,
    textAlign: 'center',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    width: '100%',
  },
  resultLabel: {
    color: '#BDBDBD',
    fontSize: 16,
    width: '40%',
  },
  progressBarContainer: {
    height: 12,
    flex: 1,
    backgroundColor: '#333',
    borderRadius: 6,
    marginHorizontal: 10,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 6,
  },
  resultConfidence: {
    color: '#BDBDBD',
    fontSize: 14,
    width: '15%',
    textAlign: 'right',
  },
  skeletonContainer: {
    backgroundColor: '#1E1E1E',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  skeletonLabel: {
    width: '30%',
    height: 20,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  skeletonBar: {
    flex: 1,
    height: 20,
    backgroundColor: '#333',
    borderRadius: 4,
    marginLeft: 15,
  },
});

