from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
import os
from PIL import Image
import tensorflow as tf
from tensorflow.keras.applications import ResNet50, VGG16
from tensorflow.keras.models import Model
from tensorflow.keras.layers import Dense, Dropout, GlobalAveragePooling2D, BatchNormalization
from tensorflow.keras.applications.resnet50 import preprocess_input as resnet_preprocess
from tensorflow.keras.applications.vgg16 import preprocess_input as vgg_preprocess

app = Flask(__name__)
CORS(app)

BASE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(BASE, 'models')

# ─── Rebuild coral model architecture ────────────────────────────────────────
def build_coral_model():
    base = ResNet50(weights=None, include_top=False, input_shape=(224, 224, 3))
    x = base.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(256, activation='relu')(x)
    x = Dropout(0.4)(x)
    output = Dense(3, activation='softmax')(x)
    model = Model(inputs=base.input, outputs=output)
    return model

# ─── Rebuild fish model architecture ─────────────────────────────────────────
def build_fish_model():
    base = VGG16(weights=None, include_top=False, input_shape=(224, 224, 3))
    x = base.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(512, activation='relu')(x)
    x = Dropout(0.4)(x)
    x = Dense(256, activation='relu')(x)
    x = Dropout(0.3)(x)
    output = Dense(13, activation='softmax')(x)
    model = Model(inputs=base.input, outputs=output)
    return model

print("Building and loading coral model...")
coral_model = build_coral_model()
coral_model.load_weights(os.path.join(MODELS, 'resnet50_coral.weights.h5'))
print("Coral model ready.")

print("Building and loading fish model...")
fish_model = build_fish_model()
fish_model.load_weights(os.path.join(MODELS, 'vgg16_fish.weights.h5'))
print("Fish model ready.")

# ─── Load data ────────────────────────────────────────────────────────────────
print("Loading data mining results...")
reef_df = pd.read_csv(os.path.join(MODELS, 'reef_sites_master.csv'))
rules_df = pd.read_csv(os.path.join(MODELS, 'association_rules.csv'))
print("Data loaded.")

# ─── Class labels ─────────────────────────────────────────────────────────────
CORAL_CLASSES = ['healthy', 'bleached', 'dead']

FISH_CLASSES = [
    '01_Dascyllus_reticulatus',
    '02_plectroglyphidodon_dickii',
    '03_Chromis_chrysura',
    '04_Amphiprion_clarkii',
    '05_chaetodon_lunulatus',
    '06_chaetodon_trifascial',
    '07_myripristis_kuntee',
    '08_Acanthurus_nigrofuscus',
    '09_hemigymnus_fasciatus',
    '10_Neoniphon_sammara',
    '12_cathigaster_valentini',
    '13_pomacentrus_moluccensis',
    '16_lutjanus_fulvus'
]

FISH_COMMON_NAMES = {
    '01_Dascyllus_reticulatus': 'Reticulate Dascyllus',
    '02_plectroglyphidodon_dickii': "Dick's Damselfish",
    '03_Chromis_chrysura': 'Straw-coloured Chromis',
    '04_Amphiprion_clarkii': "Clark's Anemonefish",
    '05_chaetodon_lunulatus': 'Oval Butterflyfish',
    '06_chaetodon_trifascial': 'Wedged Butterflyfish',
    '07_myripristis_kuntee': 'Epaulette Soldierfish',
    '08_Acanthurus_nigrofuscus': 'Brown Surgeonfish',
    '09_hemigymnus_fasciatus': 'Barred Thicklip',
    '10_Neoniphon_sammara': 'Sammara Squirrelfish',
    '12_cathigaster_valentini': "Valentinni's Sharpnose Puffer",
    '13_pomacentrus_moluccensis': 'Lemon Damselfish',
    '16_lutjanus_fulvus': 'Blacktail Snapper'
}

# ─── Helper ───────────────────────────────────────────────────────────────────
def preprocess_image(file, preprocess_fn):
    img = Image.open(file).convert('RGB')
    img = img.resize((224, 224))
    arr = np.array(img, dtype=np.float32)
    arr = preprocess_fn(arr)
    return np.expand_dims(arr, axis=0)

# ─── Routes ──────────────────────────────────────────────────────────────────
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Coral Reef API running'})

@app.route('/api/classify-coral', methods=['POST'])
def classify_coral():
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400
    try:
        file = request.files['image']
        img_array = preprocess_image(file, resnet_preprocess)
        preds = coral_model.predict(img_array, verbose=0)[0]
        pred_idx = int(np.argmax(preds))
        pred_class = CORAL_CLASSES[pred_idx]
        confidence = float(preds[pred_idx])
        probabilities = {
            CORAL_CLASSES[i]: round(float(preds[i]) * 100, 2)
            for i in range(len(CORAL_CLASSES))
        }
        severity_map = {
            'healthy': 'Ecosystem Healthy',
            'bleached': 'Bleaching Detected',
            'dead': 'Reef Mortality Detected'
        }
        return jsonify({
            'prediction': pred_class,
            'confidence': round(confidence * 100, 2),
            'probabilities': probabilities,
            'severity': severity_map[pred_class],
            'status': 'success'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/identify-fish', methods=['POST'])
def identify_fish():
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400
    try:
        file = request.files['image']
        img_array = preprocess_image(file, vgg_preprocess)
        preds = fish_model.predict(img_array, verbose=0)[0]
        top3_idx = np.argsort(preds)[::-1][:3]
        top3 = []
        for idx in top3_idx:
            species_key = FISH_CLASSES[idx]
            top3.append({
                'rank': len(top3) + 1,
                'species': species_key,
                'common_name': FISH_COMMON_NAMES.get(species_key, species_key),
                'confidence': round(float(preds[idx]) * 100, 2)
            })
        return jsonify({
            'top_species': top3,
            'primary_species': top3[0]['common_name'],
            'primary_confidence': top3[0]['confidence'],
            'status': 'success'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/associations', methods=['GET'])
def get_associations():
    try:
        top_rules = rules_df.nlargest(20, 'lift')
        rules_list = []
        for _, row in top_rules.iterrows():
            rules_list.append({
                'antecedents': str(row['antecedents']),
                'consequents': str(row['consequents']),
                'support': round(float(row['support']), 4),
                'confidence': round(float(row['confidence']), 4),
                'lift': round(float(row['lift']), 4)
            })
        return jsonify({'rules': rules_list, 'total': len(rules_df), 'status': 'success'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/clusters', methods=['GET'])
def get_clusters():
    try:
        sample = reef_df[['Latitude_Degrees', 'Longitude_Degrees',
                          'Risk_Label', 'Cluster', 'Percent_Bleaching',
                          'Temperature_Mean', 'Country_Name',
                          'Ocean_Name']].dropna()
        sample = sample.sample(min(2000, len(sample)), random_state=42)
        cluster_summary = reef_df.groupby('Risk_Label').agg({
            'Percent_Bleaching': 'mean',
            'Temperature_Mean': 'mean',
            'SSTA_DHW': 'mean',
            'Site_ID': 'count'
        }).round(3).reset_index()
        cluster_summary.columns = ['risk_label', 'avg_bleaching',
                                   'avg_temp', 'avg_dhw', 'count']
        return jsonify({
            'sites': sample.to_dict('records'),
            'cluster_summary': cluster_summary.to_dict('records'),
            'total_sites': len(reef_df),
            'status': 'success'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dashboard-stats', methods=['GET'])
def get_dashboard_stats():
    try:
        total = len(reef_df)
        pct_bleached = round(
            reef_df[reef_df['Percent_Bleaching'] > 0].shape[0] / total * 100, 1)
        critical = round(
            reef_df[reef_df['Risk_Label'] == 'Critical'].shape[0] / total * 100, 1)
        hotspots = int(reef_df['Is_Outlier'].sum()) if 'Is_Outlier' in reef_df.columns else 0
        countries = int(reef_df['Country_Name'].nunique())
        risk_dist = reef_df['Risk_Label'].value_counts().to_dict()
        ocean_dist = reef_df['Ocean_Name'].value_counts().head(5).to_dict()
        return jsonify({
            'total_sites': total,
            'pct_bleached': pct_bleached,
            'pct_critical': critical,
            'hotspots': hotspots,
            'countries_monitored': countries,
            'risk_distribution': risk_dist,
            'ocean_distribution': ocean_dist,
            'coral_model_accuracy': 97.56,
            'fish_model_accuracy': 98.76,
            'total_rules': len(rules_df),
            'status': 'success'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)