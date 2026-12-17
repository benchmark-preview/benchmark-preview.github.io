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
    ['antibody hashing measurement', '抗体条形码测量', 'Measures antibody-linked sample barcodes on individual cells. These tags help identify each cell’s sample of origin, rather than measuring protein abundance.', '读取单细胞上与抗体相连的样本条形码，用于判断细胞来自哪个样本，不等同于蛋白丰度测量。'],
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
    ['time series', '时间序列', 'Typically regularly sampled sensor or physiological readings, such as accelerometer data, ECG, or machine vibration.', '通常按固定间隔采样的传感器或生理读数，如加速度、心电和机器振动。'],
    ['speech', '语音', 'Audio whose primary content is human speech. It retains acoustic information such as tone and rhythm, unlike a text transcript.', '以人类讲话为主要内容的声音信号。与文字转写不同，它保留音色、语调和节奏等信息。'],
    ['general audio', '通用音频', 'Sound recordings or features whose main content is not speech, such as music or environmental sounds.', '不以讲话为主要内容的声音或其特征，例如音乐和环境声。'],
    ['earth & climate time series', '地球与气候时间序列', 'Observations of Earth or its environment collected over time, such as weather, soil moisture, or satellite vegetation indices.', '随时间记录的地球与环境观测数据，例如气象、土壤湿度和卫星植被指数。'],
    ['spectrum', '光谱／能谱', 'Measurements sampled along a wavelength or energy axis. The ordered axis is wavelength or energy, not elapsed time.', '沿波长或能量轴采样的测量值。有序轴是波长或能量，不是时间。'],
    ['neural signal', '神经信号', 'Time-varying recordings of brain activity or its physiological correlates, such as EEG, intracortical signals, or fNIRS.', '记录脑活动或其生理相关变化的信号，例如脑电、皮层内信号和功能性近红外信号。'],
    ['skeleton', '骨架序列', 'A sequence of tracked joint coordinates that represents body pose and motion without storing full video frames.', '由按时间排列的关节坐标组成，记录人体姿态和动作，不需要保留完整视频帧。'],
    ['light curve', '天文光变曲线', 'Brightness measurements of an astronomical object over time, often in several bands and at irregular intervals.', '记录天体亮度随时间的变化，常包含多个波段，观测间隔也可能不固定。'],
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
    ['molecular fingerprint', '分子指纹', 'A fixed-length bit or count vector encoding structural patterns such as chemical substructures.', '以固定长度的位向量或计数向量编码分子的结构模式，例如所含化学子结构。'],
    ['3D molecular structure', '分子三维结构', 'The three-dimensional arrangement of a molecule’s atoms, typically expressed as coordinates for one conformation.', '分子原子在三维空间的排列，通常用某个构象下的原子坐标表示。'],
    ['crystal structure', '晶体结构', 'A periodic arrangement of atoms, described by a repeating unit cell and atomic positions within it.', '原子在空间中的周期性排列，由重复的晶胞及晶胞内的原子位置描述。'],
  ]],
];
