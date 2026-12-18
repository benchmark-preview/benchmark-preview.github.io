// English labels are exact source_modality values from the v5 vocabulary.
// Each row is [canonical label, Chinese name, English definition, Chinese definition].
export const modalityGroups = [
  ['Text', '文本', [
    ['text', '文本', 'Natural-language words or sentences, such as captions, reports, or dialogue. OCR and speech transcripts also count as text.', '自然语言写成的文字，如图片说明、临床报告或对话。OCR 识别和语音转写得到的文字也归这一类。'],
    ['source code', '源代码', 'Program instructions written in a programming language, such as Java functions or Python snippets.', '用编程语言编写的程序文本，如 Java 函数或 Python 代码片段。'],
  ]],
  ['Omics', '组学', [
    ['RNA expression', 'RNA 表达', 'Quantifies the abundance of RNA transcripts across genes or other features in a cell or sample.', '衡量细胞或样本中不同基因等对应的 RNA 转录本丰度。'],
    ['protein abundance measurement', '蛋白丰度测量', 'Measures the amount of specific proteins, for example using antibody tags or a protein array.', '测量特定蛋白质的相对或绝对丰度，例如采用抗体标签或蛋白芯片。'],
    ['chromatin accessibility measurement', '染色质可及性测量', 'Measures how accessible regions of the genome are, for example through ATAC-seq signals.', '衡量基因组各区域的染色质开放程度，例如通过 ATAC-seq 获得的信号。'],
    ['DNA methylation', 'DNA 甲基化', 'Records the presence or level of methylation at DNA sites or regions, often at CpG sites.', '记录 DNA 位点或区域的甲基化状态或程度，常见单位是 CpG 位点。'],
    ['miRNA expression', '微小 RNA 表达', 'Measures the abundance of microRNAs, short RNA molecules involved in regulating gene expression.', '测量参与基因表达调控的短 RNA 分子（miRNA）的丰度。'],
    ['copy-number variation', '拷贝数变异', 'Records gains or losses of copies of genomic segments relative to a reference or baseline.', '记录基因组片段相对于参考或基线的拷贝数增加或减少。'],
  ]],
  ['Images and Spatial Data', '图像与空间数据', [
    ['3D point cloud', '三维点云', 'A set of sampled positions in three-dimensional space, often recorded by LiDAR. Each point has an XYZ coordinate, and may also carry a measured attribute.', '在三维空间中采样的一组位置，常由激光雷达获取。每个点包含 XYZ 坐标，有时还附带测量属性。'],
    ['RGB image', 'RGB 图像', 'A 2D raster with red, green, and blue channels. It includes ordinary color photos and three-channel false-color composites.', '由红、绿、蓝三个通道构成的二维图像，包括普通彩照和已经合成为三通道的假彩色图像。'],
    ['elevation raster (DEM)', '高程栅格（DEM）', 'A grid whose cells store elevation values, describing the height of terrain or a surface across a geographic area.', '用规则网格记录地理区域内地表或地物表面的高程。像素值表示高度，不是颜色。'],
    ['multispectral image', '多光谱图像', 'Several selected wavelength bands measured across the same scene, often including near infrared.', '在同一片区域记录多个选定波段的影像，常包含可见光和近红外。'],
    ['hyperspectral image', '高光谱图像', 'A spatial image that records many narrow wavelength bands per pixel, preserving a spectrum at each location.', '每个像素含有许多窄波段的测量值，同时记录空间位置和该位置的光谱。'],
    ['depth map', '深度图', 'A 2D grid of distances or depths from a camera or sensor, typically aligned with an image of the scene.', '用二维网格记录场景各点到相机或传感器的深度，通常可与同一场景的图像对齐。'],
    ['microscopy image', '显微图像', 'An image acquired with a microscope, such as optical, fluorescence, or electron microscopy, regardless of channel count.', '由光学、荧光或电子显微镜等设备采集的图像，不以颜色或通道数区分。'],
    ['SAR image', '合成孔径雷达图像', 'A radar image formed from microwave echoes, representing how strongly the observed surface scatters the radar signal.', '利用微波回波形成的合成孔径雷达图像，反映被观测表面对雷达信号的散射特性。'],
    ['grayscale image', '灰度图像', 'A 2D image with one intensity channel, such as a grayscale handwritten digit.', '用单个强度通道表示的二维图像，例如灰度手写数字。'],
    ['infrared image', '红外图像', 'A spatial image measured in infrared wavelengths, including thermal images that capture emitted radiation.', '在红外波段获得的空间图像，包括记录物体热辐射的热成像。'],
    ['OCT volume', 'OCT 体数据', 'A 3D volume from optical coherence tomography, assembled from depth-resolved scans such as cross sections of the retina.', '由光学相干断层扫描获得的三维体数据，例如由多张视网膜断层图组成的体积。'],
    ['charge density field', '电荷密度场', 'A spatial grid of charge density values, describing where charge is distributed within a material or structure.', '在空间网格上记录电荷密度，描述电荷在材料或结构内部如何分布。'],
    ['radio astronomical image', '射电天文图像', 'A map of radio emission from a region of the sky, reconstructed from radio telescope measurements.', '由射电望远镜观测重建的天空图像，表示某片天区的射电辐射分布。'],
  ]],
  ['Video', '视频', [
    ['RGB video', 'RGB 视频', 'A time-ordered sequence of RGB frames that preserves the motion and appearance of a scene.', '按时间排列的 RGB 帧序列，保留场景的外观及运动变化。'],
    ['depth video', '深度视频', 'A time-ordered sequence of depth maps that captures how scene geometry changes over time.', '按时间排列的深度图序列，记录场景几何结构随时间的变化。'],
  ]],
  ['Sequential Signal', '序列信号', [
    ["General Time Series", "通用时间序列", "Time-indexed measurements such as weather, financial prices, energy demand, traffic, and industrial process readings. Also includes joint multichannel inputs with heterogeneous sensors.", "按时间记录的气象、金融价格、能源负荷、交通流量和工业过程量等，也包括不同传感器联合输入的多通道时序。"],
    ["Inertial Signal", "惯性信号", "Motion measurements centred on acceleration and angular velocity, sometimes accompanied by magnetometer, compass or orientation channels.", "以加速度和角速度为核心的运动测量，可附带磁力计、罗盘或姿态通道。"],
    ["EEG", "脑电信号", "Scalp electrode recordings of brain electrical activity, described by channel, reference and sampling rate.", "通过头皮电极记录脑部电活动，通道、参考方式和采样率是信号的一部分。"],
    ["ECG", "心电信号", "Electrode measurements of the electrical activity of the heart over time, with one or more leads.", "用一个或多个导联记录心脏电活动随时间的变化。"],
    ["EMG", "肌电信号", "Electrical activity associated with muscle activation, recorded by surface or intramuscular electrodes.", "由表面或肌内电极记录与肌肉激活相关的电活动。"],
    ["EOG", "眼电信号", "Electrical potential differences measured near the eyes that vary with eye movement and blinks.", "在眼睛周围测得的电位差，会随眼球运动和眨眼而变化。"],
    ["MEG", "脑磁信号", "Measurements of magnetic fields associated with neural activity, captured by a sensor array over time.", "用传感器阵列连续测量与神经活动相关的磁场。"],
    ["fNIRS", "功能性近红外信号", "Near-infrared optical measurements of haemodynamic changes, often represented by oxygenated and deoxygenated haemoglobin traces.", "通过近红外光学测量血流动力学变化，常用氧合和脱氧血红蛋白曲线表示。"],
    ["Speech", "语音", "Audio whose primary content is human speech, including timing, emphasis and intonation.", "以人类讲话为主的声音信号，保留节奏、重音和语调。"],
    ["Non-speech Audio", "非语音音频", "Sound recordings or derived features primarily describing music, environmental events, machinery or impacts.", "主要描述音乐、环境事件、设备声或物体撞击声的录音及派生特征。"],
    ["Spectral Signal", "谱信号", "Measurements on a physical axis such as wavelength, frequency, energy or mass-to-charge ratio.", "沿波长、频率、能量或质荷比等物理坐标进行的测量。"],
    ["Skeletal Motion", "骨架动作", "A sequence of joint coordinates with a defined topology that captures body pose and motion.", "按时序排列、具有明确关节连接关系的人体姿态和动作坐标。"],
    ["Astronomical Light Curve", "天文光变曲线", "Brightness measurements of an astronomical object over time, often across filters and at irregular intervals.", "测量天体的亮度随时间的变化，常包含多个滤光波段且观测间隔不固定。"],
  ]],
  ['Tabular', '表格', [
    ['attributes', '属性字段', 'A fixed set of named fields, possibly mixing numbers and categories, such as clinical variables or catalogue measurements.', '由一组固定的具名字段组成，可同时包含数值和类别，例如临床指标或星表属性。'],
  ]],
  ['Event Stream', '事件流', [
    ['auditory spike stream', '听觉脉冲流', 'A timestamped stream of spikes from auditory channels. Unlike a waveform, it records when events fire rather than sampling amplitude at each step.', '由带时间戳的听觉通道脉冲组成。它记录事件何时触发，而非逐时刻记录波形振幅。'],
    ['visual event stream', '视觉事件流', 'An asynchronous stream of pixel-level brightness changes, typically recorded with coordinates, timestamps, and polarity.', '异步记录像素亮度的变化，通常包含坐标、时间戳和变化方向，而不是固定帧率的视频。'],
  ]],
  ['Molecular', '分子与晶体', [
    ['SMILES', 'SMILES 分子表示', 'A line notation that uses symbols to describe a molecule’s atoms and bonds, including stereochemistry when specified.', '用一行符号表示分子的原子和化学键，也可显式标注立体化学信息。'],
    ['protein sequence', '蛋白质序列', 'The ordered amino-acid residues of a protein, commonly written as one-letter symbols.', '按顺序排列的蛋白质氨基酸残基，通常用单字母符号表示。'],
    ['3D molecular structure', '分子三维结构', 'The three-dimensional arrangement of a molecule’s atoms, typically expressed as coordinates for one conformation.', '分子原子在三维空间的排列，通常用某个构象下的原子坐标表示。'],
    ['crystal structure', '晶体结构', 'A periodic arrangement of atoms, described by a repeating unit cell and atomic positions within it.', '原子在空间中的周期性排列，由重复的晶胞及晶胞内的原子位置描述。'],
  ]],
];
