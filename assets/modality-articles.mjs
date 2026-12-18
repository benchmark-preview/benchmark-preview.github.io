// Localized article paragraphs and diagram labels for the Modality Guide.
export const articles = {
  "text": {
    "overview": [
      "Natural-language words or sentences, such as captions, reports, or dialogue. OCR and speech transcripts also count as text. Text carries meaning through words, order and context. In a multimodal record it can describe a visible scene, convey a speaker’s words or add information that the image or audio alone does not provide.",
      "自然语言写成的文字，如图片说明、临床报告或对话。OCR 识别和语音转写得到的文字也归这一类。文字通过词语、顺序和上下文传递含义。在多模态样本中，它可以描述场景、记录话语，也可以补充图像或音频中没有直接呈现的信息。"
    ],
    "representation": [
      "A string or sequence of word tokens; examples include a meme caption or the transcript of speech. When a model tokenizes the text, the resulting sequence normally keeps the order of the original string; saving offsets lets a system map tokens back to the source.",
      "常见形式是一段字符串或词元序列，例如表情包文字、语音转写。模型通常将文字切分为有序词元；保留字符偏移可以把词元映射回原文。"
    ],
    "applications": [
      "Text supports document retrieval, sentiment classification and image–text alignment. In meme analysis, for example, the caption may change how an otherwise innocuous picture is interpreted.",
      "文本常用于文档检索、情感分类和图文对齐。例如，表情包的配文可能让一幅单看无害的图片产生完全不同的含义。"
    ],
    "diagram": {
      "shape": "tokens",
      "labels": [
        "Sentence",
        "Ordered tokens",
        "Document retrieval",
        "句子",
        "有序词元",
        "文档检索"
      ]
    }
  },
  "source-code": {
    "overview": [
      "Program instructions written in a programming language, such as Java functions or Python snippets. A program encodes behavior through syntax, names and control flow; code from different projects may express the same operation in very different forms.",
      "用编程语言编写的程序文本，如 Java 函数或 Python 代码片段。程序用语法、命名和控制流表达行为，不同项目中的代码即使写法相差很大，也可能实现同一种操作。"
    ],
    "representation": [
      "A source file, function, or pair of functions; formatting and punctuation can affect meaning. Lexical tokens or syntax trees can be derived from the source. They are alternate representations of that source, not automatically new input modalities.",
      "常见形式是源码文件、函数或函数对；缩进和标点可能直接影响程序含义。可以从源代码提取词法单元或语法树；这些是同一来源的不同表示，不自动算作新增模态。"
    ],
    "applications": [
      "Typical uses include code search, clone detection and code classification. In clone detection a pair can be semantically similar even when variable names or control structures differ.",
      "源代码常用于代码检索、克隆检测和代码分类。克隆检测中的两个函数即使变量名或控制结构不同，也可能实现相同功能。"
    ],
    "diagram": {
      "shape": "tokens",
      "labels": [
        "Source file",
        "Code tokens",
        "Clone detection",
        "源码文件",
        "代码词元",
        "克隆检测"
      ]
    }
  },
  "rna-expression": {
    "overview": [
      "Quantifies the abundance of RNA transcripts across genes or other features in a cell or sample. Expression profiles describe which genes are active and to what extent. Measurements may cover a whole tissue sample or individual cells; those two levels answer different biological questions.",
      "衡量细胞或样本中不同基因等对应的 RNA 转录本丰度。表达谱描述哪些基因出现了表达及其丰度。测量单位可以是整块组织样本，也可以是单个细胞，两者回答的问题不同。"
    ],
    "representation": [
      "A cell-by-gene or sample-by-gene matrix, with counts or normalized expression values. Raw counts can be sparse, especially at single-cell resolution. Cell or sample identifiers and stable gene identifiers are needed to align the matrix with other measurements.",
      "通常是细胞 × 基因或样本 × 基因矩阵，元素为计数或归一化表达量。原始计数在单细胞数据中通常较稀疏；与其他测量配对时，需要保留细胞或样本标识和稳定的基因标识。"
    ],
    "applications": [
      "Profiles are used to identify cell types and compare cell states. Joint measurement with proteins or chromatin accessibility can show which signals agree and which reflect different aspects of a cell.",
      "表达谱用于识别细胞类型和比较细胞状态。同一细胞的蛋白丰度或染色质可及性可帮助判断不同信号在哪里一致、在哪里互补。"
    ],
    "diagram": {
      "shape": "matrix",
      "labels": [
        "Cell and gene IDs",
        "Expression matrix",
        "Cell-type classification",
        "细胞和基因标识",
        "表达矩阵",
        "细胞类型分类"
      ]
    }
  },
  "protein-abundance-measurement": {
    "overview": [
      "Measures the amount of specific proteins, for example using antibody tags or a protein array. Protein abundance measures molecular products rather than the RNA used as a template. Protein and RNA levels need not track each other closely because translation and degradation affect the former.",
      "测量特定蛋白质的相对或绝对丰度，例如采用抗体标签或蛋白芯片。蛋白丰度测量的是蛋白质产物，而不是作为模板的 RNA。翻译和降解都会影响蛋白丰度，因此两者不一定同步变化。"
    ],
    "representation": [
      "A sample-by-protein matrix of measured signals, such as antibody-derived tag counts. Entries depend on the assay: antibody-tag counts and mass-spectrometry intensities are different measurements, often requiring different normalization.",
      "通常是样本 × 蛋白矩阵，例如用抗体来源标签的计数表示测量信号。矩阵元素取决于实验方法；抗体标签计数和质谱强度并不是同一种测量，往往需要不同的归一化方式。"
    ],
    "applications": [
      "Protein panels support cell phenotyping and comparisons across conditions. In paired measurements, surface proteins can help distinguish cell populations with similar RNA profiles.",
      "蛋白面板可用于识别细胞表型和比较不同条件。同一细胞的表面蛋白测量能帮助区分 RNA 表达相近的细胞群。"
    ],
    "diagram": {
      "shape": "matrix",
      "labels": [
        "Protein panel",
        "Protein matrix",
        "Cell phenotyping",
        "蛋白面板",
        "蛋白矩阵",
        "细胞表型识别"
      ]
    }
  },
  "chromatin-accessibility-measurement": {
    "overview": [
      "Measures how accessible regions of the genome are, for example through ATAC-seq signals. Accessibility indicates which regions of chromatin are relatively open. It is informative about regulatory state without directly measuring a gene’s expression.",
      "衡量基因组各区域的染色质开放程度，例如通过 ATAC-seq 获得的信号。染色质可及性反映哪些基因组区域相对开放，可帮助理解调控状态，但不直接测量基因表达。"
    ],
    "representation": [
      "A cell-by-region matrix, where the regions are often genomic peaks. Values are often sparse fragment counts or binary indicators; the reference genome and genomic interval definitions determine what each column means.",
      "常见形式是细胞 × 基因组区域矩阵，区域通常由开放染色质峰定义。数值常是稀疏的片段计数，也可表示是否检测到信号；每列含义由参考基因组版本和区域边界决定。"
    ],
    "applications": [
      "Accessibility profiles are used to compare regulatory programs across cell populations. When paired with RNA, they can help associate open regions with expression changes without by themselves proving causation.",
      "可及性谱用于比较不同细胞群的调控状态。与 RNA 配对后，可寻找开放区域与表达变化的关联，但这种关联本身并不能证明因果。"
    ],
    "diagram": {
      "shape": "matrix",
      "labels": [
        "Genomic intervals",
        "Region matrix",
        "Regulatory-state analysis",
        "基因组区间",
        "区域矩阵",
        "调控状态分析"
      ]
    }
  },
  "dna-methylation": {
    "overview": [
      "Records the presence or level of methylation at DNA sites or regions, often at CpG sites. Methylation data describe a chemical modification of DNA, commonly measured at CpG sites. The patterns vary across tissues and can carry information not present in the DNA sequence alone.",
      "记录 DNA 位点或区域的甲基化状态或程度，常见单位是 CpG 位点。DNA 甲基化数据描述 DNA 上的一种化学修饰，常以 CpG 位点为测量对象。甲基化模式随组织而异，能提供 DNA 序列本身没有给出的信息。"
    ],
    "representation": [
      "A sample-by-site matrix, often containing fractions or estimates of methylation at CpG sites. Fractions depend on measurement coverage and assay. A measured low value is distinct from a site with inadequate coverage or a missing measurement.",
      "常见形式是样本 × 位点矩阵，例如记录 CpG 位点的甲基化比例或估计值。甲基化比例受测序覆盖和检测方法影响。实测比例低，与覆盖不足或者没有测到，并不是一回事。"
    ],
    "applications": [
      "Methylation profiles support tissue classification and studies of epigenetic differences. Combining them with expression helps examine whether patterns of modification and gene activity vary together.",
      "甲基化谱可用于组织分类和表观遗传差异研究。与表达谱联合分析，可以检查修饰模式和基因活动是否同步变化。"
    ],
    "diagram": {
      "shape": "matrix",
      "labels": [
        "CpG sites",
        "Methylation matrix",
        "Tissue classification",
        "CpG 位点",
        "甲基化矩阵",
        "组织分类"
      ]
    }
  },
  "mirna-expression": {
    "overview": [
      "Measures the abundance of microRNAs, short RNA molecules involved in regulating gene expression. MicroRNAs are short noncoding RNAs involved in regulation. Their abundance profiles describe a distinct set of molecules rather than another naming convention for messenger RNA genes.",
      "测量参与基因表达调控的短 RNA 分子（miRNA）的丰度。微小 RNA（miRNA）是一类参与调控的短非编码 RNA。其丰度谱对应的是一类不同的分子，而不是信使 RNA 基因的另一套名称。"
    ],
    "representation": [
      "A sample-by-miRNA matrix of read counts or normalized abundance. A matrix may report raw read counts or normalized abundance; whether the identifiers refer to mature strands or precursors matters when joining studies.",
      "通常是样本 × miRNA 矩阵，以读段计数或归一化后的丰度表示。矩阵可记录读段计数或归一化丰度；合并不同研究时，要确认标识对应成熟链还是前体。"
    ],
    "applications": [
      "These profiles are used to compare cell or tissue states and study possible post-transcriptional regulation. Paired messenger RNA measurements help interpret patterns across the two molecular layers.",
      "这类数据用于比较细胞或组织状态，以及研究潜在的转录后调控。配对的信使 RNA 数据有助于解释两个分子层面的共同变化。"
    ],
    "diagram": {
      "shape": "matrix",
      "labels": [
        "Small RNA IDs",
        "Abundance matrix",
        "State comparison",
        "短 RNA 标识",
        "丰度矩阵",
        "状态比较"
      ]
    }
  },
  "copy-number-variation": {
    "overview": [
      "Records gains or losses of copies of genomic segments relative to a reference or baseline. Copy-number variation records genomic regions that are present in more or fewer copies than a reference. It represents dosage over regions, not the sequence of individual nucleotide substitutions.",
      "记录基因组片段相对于参考或基线的拷贝数增加或减少。拷贝数变异记录相对于参考状态增加或减少的基因组拷贝。它描述的是区域剂量，不是单个核苷酸的替换序列。"
    ],
    "representation": [
      "Genomic intervals with copy-number estimates, or values summarized by region or gene. Representations include continuous log ratios, segment calls and gene-level summaries. The reference, segmentation and thresholds should be known before merging values.",
      "可以是带拷贝数估计值的基因组区段，也可以是汇总到区域或基因的矩阵。常见表示包括连续的对数比值、分段判定和基因级汇总；合并数据前应明确参考基准、分段方式和判定阈值。"
    ],
    "applications": [
      "Copy-number profiles help characterize tumors and compare genomic alterations across samples. Paired RNA measurements can be used to examine associations between gene dosage and expression.",
      "拷贝数谱有助于描述肿瘤特征、比较不同样本的基因组改变。配对 RNA 数据可用于研究基因剂量与表达量的关联。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Genomic segments",
        "Dosage profile",
        "Alteration comparison",
        "基因组片段",
        "剂量谱",
        "变异比较"
      ]
    }
  },
  "rgb-image": {
    "overview": [
      "RGB images capture visible appearance through red, green and blue channels. Their color and texture describe reflected or emitted light, not physical depth or object distance.",
      "RGB 图像通过红、绿、蓝三路记录可见光外观。颜色和纹理反映光的反射或发射，不直接表示物体距离。"
    ],
    "representation": [
      "A height-by-width-by-three grid. Three-band composites use the same format even when their bands are not visible light. An image can be stored as a three-channel pixel array, usually ordered by height, width and channel in a file or arranged channel-first for a model.",
      "通常是高 × 宽 × 3 的阵列。假彩色图也可以采用同样的格式，但通道不一定来自可见光。一张图像可表示为三通道像素阵列；文件中通常按高、宽和通道排列，进入模型时也可调整为通道在前。"
    ],
    "applications": [
      "Applications include object recognition, semantic segmentation and image retrieval. In RGB–depth tasks, appearance can distinguish materials with similar shapes, while depth adds geometric cues.",
      "RGB 图像用于物体识别、语义分割和图像检索。在 RGB 与深度联合任务中，颜色和纹理可以区分形状相近的材料，深度则提供几何信息。"
    ],
    "diagram": {
      "shape": "image",
      "labels": [
        "Visible light",
        "Three channels",
        "Object recognition",
        "可见光",
        "三个颜色通道",
        "物体识别"
      ]
    }
  },
  "elevation-raster-dem": {
    "overview": [
      "An elevation raster describes terrain geometry by recording height relative to a vertical datum. LiDAR, interferometric radar and stereo photogrammetry are common sources; SRTM, ASTER GDEM and Copernicus DEM are representative products. Surface models can include vegetation and buildings, whereas terrain models aim to represent bare ground.",
      "高程栅格描述地表的高程和地形几何结构。与记录光谱、颜色和纹理的光学影像不同，它记录各位置相对于指定垂直基准面的高度。高程可通过激光雷达、干涉合成孔径雷达和立体摄影测量获取，代表性产品包括 SRTM、ASTER GDEM 和 Copernicus DEM。数字表面模型（DSM）可包含建筑和植被，数字地形模型（DTM）则着重描述裸地。"
    ],
    "representation": [
      "An elevation raster is a regular grid of heights, typically in metres, with one value per horizontal position. This is a 2.5D representation: a single-channel H × W grid cannot describe overhangs or several heights at one position. GeoTIFF can store the grid with its coordinate system and pixel-to-map transform; slope, aspect and hillshade can be derived from its neighbourhoods.",
      "数字高程模型（DEM）通常以二维规则栅格表示，每格对应一个水平位置和一个高程值，通常以米为单位。它用 1 × H × W 的单通道阵列表达三维地形，但同一平面位置只保留一个高度，因此属于 2.5 维表示。GeoTIFF 可同时保存栅格、坐标参考系统和地理变换；利用相邻栅格的高度还可计算坡度、坡向和地形阴影。"
    ],
    "applications": [
      "Elevation grids support watershed delineation, flood modelling, slope analysis and terrain visualisation. Heights relative to bare ground can estimate building or canopy height. In remote sensing, elevation complements optical and radar images for land-cover mapping, building extraction and terrain-aware modelling.",
      "高程栅格可用于流域划分、洪水模拟、坡度分析和三维地形建模；将表面高度减去裸地高程，还能估计建筑物或树冠高度。在遥感学习中，高程与光学、雷达影像结合，可为土地覆盖分类和建筑物提取提供互补的地形结构。"
    ],
    "diagram": {
      "shape": "terrain",
      "labels": [
        "Terrain heights",
        "Elevation grid",
        "Watershed delineation",
        "地表高程",
        "高程栅格",
        "流域划分"
      ]
    }
  },
  "hyperspectral-image": {
    "overview": [
      "Hyperspectral imagery samples the spectrum in many narrow, often adjacent bands at each spatial location. Materials that look alike in RGB can have different spectral signatures.",
      "高光谱图像在每个空间位置记录许多狭窄、通常相邻的波段。肉眼颜色相近的材料，仍可能具有不同的光谱特征。"
    ],
    "representation": [
      "The data form a height-by-width-by-band cube; a single pixel has a spectrum. Band centres, bad-band masks and radiometric units matter as much as pixel shape.",
      "数据由高、宽和波段构成，每个像素对应一条光谱。波段中心、无效波段掩码和辐射量单位与空间尺寸同样重要。"
    ],
    "applications": [
      "The modality supports material discrimination, vegetation monitoring and land-cover mapping. Radar or elevation can add structural evidence where spectral signatures alone are ambiguous.",
      "高光谱数据用于材料区分、植被监测和土地覆盖分类。当光谱特征不易区分时，雷达和高程可提供补充的结构信息。"
    ],
    "diagram": {
      "shape": "cube",
      "labels": [
        "Narrow bands",
        "Spectral cube",
        "Material discrimination",
        "窄波段",
        "光谱立方体",
        "材料区分"
      ]
    }
  },
  "depth-map": {
    "overview": [
      "A depth map estimates distance for visible scene points from a sensor viewpoint. It describes the geometry of the visible surfaces, not their colour or the full structure behind them.",
      "深度图从传感器视角记录可见表面的距离。它表达的是可见表面的几何，而不是颜色，也不能描述被遮挡的结构。"
    ],
    "representation": [
      "Depth is usually a single-channel raster aligned to an image plane; datasets may store range, axial depth or disparity, with different units and invalid-value rules.",
      "深度通常以对齐到图像平面的单通道栅格表示；数据可能保存距离、轴向深度或视差，单位和无效值规则并不相同。"
    ],
    "applications": [
      "Depth supports 3D reconstruction, indoor scene segmentation and obstacle detection. Combined with RGB, it separates visually similar regions that lie at different distances.",
      "深度图可用于三维重建、室内场景分割和障碍物检测。与 RGB 联合时，可以区分颜色相似但距离不同的区域。"
    ],
    "diagram": {
      "shape": "terrain",
      "labels": [
        "Visible surfaces",
        "Depth grid",
        "Indoor segmentation",
        "可见表面",
        "距离栅格",
        "室内场景分割"
      ]
    }
  },
  "microscopy-image": {
    "overview": [
      "An image acquired with a microscope, such as optical, fluorescence, or electron microscopy, regardless of channel count. Microscopy images resolve structures too small for ordinary imaging. Contrast depends on the instrument, illumination, staining or labels, so similarly shaped files can represent different physical signals.",
      "由光学、荧光或电子显微镜等设备采集的图像，不以颜色或通道数区分。显微图像记录普通成像看不清的微小结构。其对比度取决于仪器、照明、染色或标记，因此形状相同的图像文件可能记录不同的物理信号。"
    ],
    "representation": [
      "A recording may be a plane, a multichannel stack or a series of focal planes. Pixel size and the meaning of each channel are essential for comparisons.",
      "一次记录可以是单平面、多通道图像或一系列焦平面。比较不同图像时，需要知道像素尺寸和各通道的含义。"
    ],
    "applications": [
      "Microscopy is used for cell or tissue segmentation and material microstructure analysis. Pairing spatial images with another assay can link observed morphology to measured composition.",
      "显微图像用于细胞或组织分割、材料微结构分析。与同位置的其他测量配对后，可将观察到的形态与成分联系起来。"
    ],
    "diagram": {
      "shape": "image",
      "labels": [
        "Microscope channels",
        "Image planes",
        "Structure segmentation",
        "显微成像通道",
        "图像平面",
        "结构分割"
      ]
    }
  },
  "sar-image": {
    "overview": [
      "A radar image formed from microwave echoes, representing how strongly the observed surface scatters the radar signal. Synthetic aperture radar uses active microwave illumination. Its backscatter depends on surface roughness, geometry, moisture and acquisition conditions rather than visible-light colour.",
      "利用微波回波形成的合成孔径雷达图像，反映被观测表面对雷达信号的散射特性。合成孔径雷达（SAR）主动发射微波。回波强度受到粗糙度、表面几何、含水量和采集条件影响，并不等于可见光颜色。"
    ],
    "representation": [
      "A georeferenced raster of radar backscatter, with one or more polarization channels. Products may preserve complex values or provide calibrated intensity rasters in one or more polarizations. Viewing geometry, speckle and whether intensity is in linear or decibel units matter.",
      "通常是带地理坐标的雷达后向散射栅格，可含一个或多个极化通道。数据可保留复数信号，也可提供一个或多个极化方式的校准强度栅格。使用时要区分观测几何、斑点噪声和线性或分贝单位。"
    ],
    "applications": [
      "Radar is useful for flood mapping, land-cover classification and change detection. Its observations can complement optical images when clouds hide the surface.",
      "雷达影像可用于洪水制图、土地覆盖分类和变化检测。云层遮挡地表时，它能补充光学图像难以获取的观测。"
    ],
    "diagram": {
      "shape": "image",
      "labels": [
        "Radar backscatter",
        "Polarization raster",
        "Flood mapping",
        "雷达回波",
        "极化栅格",
        "洪水制图"
      ]
    }
  },
  "grayscale-image": {
    "overview": [
      "A grayscale image stores spatial intensity without colour channels. Brightness may represent visible luminance or another scalar measurement depending on how the image was made.",
      "灰度图像保留空间强度，却没有独立的颜色通道。亮度可能是可见光亮度，也可能是成像系统测得的另一种标量。"
    ],
    "representation": [
      "The image is a single-channel raster. Bit depth and the mapping from raw intensities to display values determine whether quantitative differences are preserved.",
      "图像通常是单通道栅格。位深和原始数值到显示灰度的映射，决定了定量差异能否保留。"
    ],
    "applications": [
      "Common applications include document recognition, inspection and shape classification. Grayscale can preserve the edges and textures needed for a task while discarding colour information.",
      "灰度图像用于文档识别、外观检测和形状分类。它可以保留任务需要的边缘和纹理，同时舍去颜色信息。"
    ],
    "diagram": {
      "shape": "image",
      "labels": [
        "Scalar intensity",
        "One-channel raster",
        "Shape classification",
        "标量强度",
        "单通道栅格",
        "形状分类"
      ]
    }
  },
  "infrared-image": {
    "overview": [
      "Infrared images record wavelengths beyond the visible range. Near-infrared imagery often measures reflected light, while thermal infrared can be sensitive to emitted radiation.",
      "红外图像记录可见光以外的波段。近红外通常反映物体对光的反射，热红外则对物体发出的热辐射敏感。"
    ],
    "representation": [
      "The representation can be a single raster or multiple infrared bands. False-colour displays are visual encodings, not temperatures unless the underlying product is calibrated accordingly.",
      "它可以是一张栅格或多个红外波段。伪彩色只是显示方式；只有数据经过相应标定，像素值才可解释为温度。"
    ],
    "applications": [
      "Near-infrared helps distinguish vegetation, while thermal imagery can support hotspot detection. Pairing infrared with visible images can separate regions that look alike in RGB.",
      "近红外有助于识别植被，热红外可辅助发现热点。与可见光图像配对，可区分 RGB 外观相似的区域。"
    ],
    "diagram": {
      "shape": "image",
      "labels": [
        "Infrared bands",
        "Intensity raster",
        "Hotspot detection",
        "红外波段",
        "强度栅格",
        "热点检测"
      ]
    }
  },
  "oct-volume": {
    "overview": [
      "A 3D volume from optical coherence tomography, assembled from depth-resolved scans such as cross sections of the retina. Optical coherence tomography (OCT) uses light interference to resolve layers and microstructure below a tissue surface. A volume assembles many cross-sectional observations.",
      "由光学相干断层扫描获得的三维体数据，例如由多张视网膜断层图组成的体积。光学相干断层成像（OCT）利用光的干涉获取组织表面下的分层与微结构。许多横截面可组成一个体数据。"
    ],
    "representation": [
      "A volume is commonly stored as a stack of slices with separate physical spacings along each axis; a single displayed slice is not the whole volume.",
      "体数据常保存为一叠切片，各轴方向具有各自的物理采样间距。显示一张切片不等于展示了整个体数据。"
    ],
    "applications": [
      "OCT volumes support retinal layer segmentation and assessment of structural changes. En face images or clinical measurements can add complementary information to the volume.",
      "OCT 体数据可用于视网膜层分割和结构变化评估。正面成像或临床测量能为体数据补充不同视角的信息。"
    ],
    "diagram": {
      "shape": "cube",
      "labels": [
        "Cross sections",
        "Slice stack",
        "Retinal layer segmentation",
        "横截面",
        "切片堆叠",
        "视网膜层分割"
      ]
    }
  },
  "charge-density-field": {
    "overview": [
      "A spatial grid of charge density values, describing where charge is distributed within a material or structure. A charge density field describes the spatial distribution of electric charge in a system. In materials datasets this is often an electron-density field calculated for a periodic cell.",
      "在空间网格上记录电荷密度，描述电荷在材料或结构内部如何分布。电荷密度场描述电荷在空间中的分布。在材料数据中，常见的是针对周期晶胞计算的电子密度场。"
    ],
    "representation": [
      "A 3D grid assigns a scalar value to every sampled position; the cell vectors, grid spacing and units are needed to interpret it. An isosurface visualises one chosen value, not the entire array.",
      "三维栅格为每个采样位置分配一个标量。解释数据时需要晶胞向量、采样间距和单位。等值面只显示所选数值对应的表面，并非完整数组。"
    ],
    "applications": [
      "Charge density is used to analyse bonding and compare electronic structure. Together with atomic geometry it can help study structure–property relationships.",
      "电荷密度可用于分析成键和比较电子结构。与原子几何一起使用，有助于研究材料结构与性质的关系。"
    ],
    "diagram": {
      "shape": "cube",
      "labels": [
        "Cell coordinates",
        "Scalar volume",
        "Bonding analysis",
        "晶胞坐标",
        "三维标量场",
        "成键分析"
      ]
    }
  },
  "radio-astronomical-image": {
    "overview": [
      "A map of radio emission from a region of the sky, reconstructed from radio telescope measurements. Radio images map measured emission at radio frequencies rather than visible light. A source may appear compact or show extended jets and lobes invisible in optical images.",
      "由射电望远镜观测重建的天空图像，表示某片天区的射电辐射分布。射电天文图像描绘天体在射电频段的辐射，而不是可见光。天体可呈点状，也可能显示光学图像中看不到的延展喷流或射电瓣。"
    ],
    "representation": [
      "A sky-coordinate raster, often stored in FITS, whose pixel values trace radio brightness. A sky raster is paired with coordinate and beam information; the pixel scale alone does not determine angular resolution. A dataset may contain one frequency plane or several.",
      "常见形式是带天球坐标的栅格，可存为 FITS；像元反映射电辐射亮度。天空栅格通常附带坐标和波束信息，像素间距不等于角分辨率。数据集可包含单个频率平面或多个频率平面。"
    ],
    "applications": [
      "Radio images support source detection, morphology classification and cross-identification with optical observations. Extended structure can be useful when a source is faint at other wavelengths.",
      "射电图像用于源检测、形态分类及与光学观测交叉匹配。当天体在其他波段较暗时，射电延展结构仍可提供分类线索。"
    ],
    "diagram": {
      "shape": "image",
      "labels": [
        "Sky emission",
        "Sky raster",
        "Source classification",
        "天区辐射",
        "天空栅格",
        "射电源分类"
      ]
    }
  },
  "rgb-video": {
    "overview": [
      "RGB video represents changes in visible appearance over time. Frame order captures motion and interactions that individual still images cannot convey.",
      "RGB 视频记录可见光外观随时间的变化。画面顺序保留了单帧无法表达的运动及物体间的互动。"
    ],
    "representation": [
      "A clip is a time-ordered sequence of colour frames; frame rate or explicit timestamps determine its time scale. Models may sample frames or consume contiguous clips.",
      "一段视频是有序的彩色帧序列，其时间尺度由帧率或时间戳决定。模型可以按一定间隔抽帧，也可以处理连续片段。"
    ],
    "applications": [
      "Video supports action recognition and event localization. In audiovisual analysis, speech or ambient sound can clarify actions with ambiguous visual evidence.",
      "视频可用于动作识别和事件定位。在视听联合分析中，语音或环境声可以帮助理解仅靠画面难以区分的动作。"
    ],
    "diagram": {
      "shape": "frames",
      "labels": [
        "Colour frames",
        "Time-ordered clip",
        "Action recognition",
        "彩色帧",
        "时序视频片段",
        "动作识别"
      ]
    }
  },
  "depth-video": {
    "overview": [
      "A time-ordered sequence of depth maps that captures how scene geometry changes over time. Depth video follows scene geometry over time. It can record changes in distance and shape even when visible-light texture provides weak cues.",
      "按时间排列的深度图序列，记录场景几何结构随时间的变化。深度视频跟踪场景几何随时间的变化。即使可见光纹理不明显，也能记录距离和可见形状的变化。"
    ],
    "representation": [
      "Each frame is a depth raster; timestamps and invalid-depth masks let downstream tools align its sequence with other sensors and avoid treating missing values as true distances.",
      "每帧都是深度栅格。时间戳可用于与其他传感器对齐，无效值掩码可避免将缺失数据当成真实距离。"
    ],
    "applications": [
      "Depth sequences support gesture recognition and pose tracking. With RGB video, depth can provide movement and shape cues when people overlap in the image plane.",
      "深度序列用于手势识别和姿态跟踪。与 RGB 视频联合时，可在人体投影重叠时补充运动和形状线索。"
    ],
    "diagram": {
      "shape": "frames",
      "labels": [
        "Depth frames",
        "Time-ordered rasters",
        "Gesture recognition",
        "深度帧",
        "时序深度栅格",
        "手势识别"
      ]
    }
  },
  "inertial-signal": {
    "overview": [
      "Motion measurements centred on acceleration and angular velocity, sometimes accompanied by magnetometer, compass or orientation channels.",
      "以加速度和角速度为核心的运动测量，可附带磁力计、罗盘或姿态通道。"
    ],
    "representation": [
      "Samples usually carry axis names, units, the sampling rate and the sensor placement or coordinate frame.",
      "样本通常附带轴名、单位、采样率以及传感器安装位置或坐标系。"
    ],
    "applications": [
      "Inertial traces capture short movements and support activity recognition across devices and users.",
      "惯性曲线能记录短时动作，可用于跨设备和跨用户的活动识别。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Motion sensors",
        "Axis traces",
        "Activity recognition",
        "运动传感器",
        "轴向曲线",
        "活动识别"
      ]
    }
  },
  "ecg": {
    "overview": [
      "Electrode measurements of the electrical activity of the heart over time, with one or more leads.",
      "用一个或多个导联记录心脏电活动随时间的变化。"
    ],
    "representation": [
      "Each lead is a voltage sequence with a known sampling rate and lead identity. Lead geometry affects the waveform.",
      "每个导联都是带采样率和导联标识的电压序列。电极与导联的空间关系会影响波形。"
    ],
    "applications": [
      "Heart rhythm and beat morphology provide cues for cardiac monitoring and multimodal physiological studies.",
      "心律和心搏形态为心脏活动监测及多模态生理研究提供信息。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "ECG leads",
        "Voltage traces",
        "Rhythm analysis",
        "心电导联",
        "电压曲线",
        "节律分析"
      ]
    }
  },
  "emg": {
    "overview": [
      "Electrical activity associated with muscle activation, recorded by surface or intramuscular electrodes.",
      "由表面或肌内电极记录与肌肉激活相关的电活动。"
    ],
    "representation": [
      "Voltage traces have electrode or muscle identifiers and sampling information. Some releases supply a derived envelope.",
      "电压曲线附带电极或肌肉标识与采样信息。有些发布版本提供派生的包络。"
    ],
    "applications": [
      "Activation timing and strength support sleep staging, motion studies and comparisons with synchronized movement.",
      "肌肉激活时刻及强弱可用于睡眠分期、动作研究及与同步运动记录进行比较。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Muscle electrodes",
        "EMG channels",
        "Activation patterns",
        "肌肉电极",
        "肌电通道",
        "激活模式"
      ]
    }
  },
  "eog": {
    "overview": [
      "Electrical potential differences measured near the eyes that vary with eye movement and blinks.",
      "在眼睛周围测得的电位差，会随眼球运动和眨眼而变化。"
    ],
    "representation": [
      "One or more channels track potential differences with the acquisition montage, units and sampling rate.",
      "一个或多个通道记录电位差，同时保留采集电极布局、单位和采样率。"
    ],
    "applications": [
      "Eye movements provide timing cues for sleep staging and for aligning ocular events with brain recordings.",
      "眼球运动为睡眠分期提供时间线索，也可用于将眼部事件与脑活动记录对齐。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Periocular electrodes",
        "EOG channels",
        "Eye-movement timing",
        "眼周电极",
        "眼电通道",
        "眼球运动时序"
      ]
    }
  },
  "meg": {
    "overview": [
      "Measurements of magnetic fields associated with neural activity, captured by a sensor array over time.",
      "用传感器阵列连续测量与神经活动相关的磁场。"
    ],
    "representation": [
      "Channel traces are tied to the sensor array geometry, sensor types, measurement units and timing information.",
      "各通道曲线与传感器阵列几何结构、传感器类型、测量单位及时间信息对应。"
    ],
    "applications": [
      "MEG supports temporal decoding of neural responses and comparison with synchronized stimuli and behaviour.",
      "脑磁可用于解码神经反应的时间过程，也可与同步刺激和行为记录比较。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Magnetic sensors",
        "Sensor traces",
        "Response decoding",
        "磁场传感器",
        "传感器曲线",
        "反应解码"
      ]
    }
  },
  "fnirs": {
    "overview": [
      "Near-infrared optical measurements of haemodynamic changes, often represented by oxygenated and deoxygenated haemoglobin traces.",
      "通过近红外光学测量血流动力学变化，常用氧合和脱氧血红蛋白曲线表示。"
    ],
    "representation": [
      "Channels identify source–detector pairs, wavelengths or derived haemoglobin species, units and sample timing.",
      "通道记录光源和探测器的配对、波长或派生血红蛋白种类，以及测量单位和采样时间。"
    ],
    "applications": [
      "Delayed haemodynamic responses can describe changes across task conditions when aligned to the experimental events.",
      "把信号与实验事件对齐后，可以利用有时间延迟的血流动力学响应描述不同任务条件。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Optical channels",
        "Haemoglobin traces",
        "Task responses",
        "光学通道",
        "血红蛋白曲线",
        "任务响应"
      ]
    }
  },
  "speech": {
    "overview": [
      "Speech records a vocal signal that carries both linguistic content and cues such as timing, emphasis and intonation. A transcript retains words but does not preserve all those cues.",
      "语音记录说话声音，既包含语言内容，也包含节奏、重音和语调等线索。文字转写保留话语内容，但不会保留所有声音特征。"
    ],
    "representation": [
      "An audio waveform or features derived from speech, such as a spectrogram. A transcript belongs to text. The waveform may be represented directly or transformed to a time–frequency array. Sampling rate, segment boundaries and silence handling affect alignment with text or video.",
      "可以是语音波形，也可以是语音提取的频谱特征；转写后的文字归文本模态。可以直接使用波形，也可以转成时频阵列。采样率、语音片段边界和静音处理都会影响与文本或视频的对齐。"
    ],
    "applications": [
      "Speech enables automatic transcription, speaker analysis and emotion recognition. In multimodal emotion analysis, prosody can supply evidence that is missing from the transcript.",
      "语音可用于自动转写、说话人分析和情绪识别。在多模态情绪分析中，韵律可以提供文字转写没有保留的线索。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Spoken waveform",
        "Time–frequency features",
        "Speech transcription",
        "说话波形",
        "时频特征",
        "语音转写"
      ]
    }
  },
  "non-speech-audio": {
    "overview": [
      "Non-speech audio captures environmental events, music, animal calls and machinery. An incidental voice can appear in an environmental recording.",
      "非语音音频可记录环境事件、音乐、动物鸣叫和机器声。环境录音中也可能偶尔出现人声。"
    ],
    "representation": [
      "A waveform or features derived from music or environmental sounds; the representation alone does not determine the modality. Audio is stored as sampled waveforms, possibly across several channels, or transformed into a spectrogram whose time and frequency axes are explicit.",
      "可以是音乐或环境声波形，也可以是从中提取的特征；存储形式本身不决定模态。音频可保存为单通道或多通道采样波形，也可转为具有明确时间轴和频率轴的频谱图。"
    ],
    "applications": [
      "Applications include sound-event classification, music tagging and machine monitoring. Combined with video, sound can identify events beyond the camera’s view.",
      "非语音音频用于声音事件分类、音乐标注和设备监测。与视频联合时，声音还能提示镜头之外发生的事件。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Audio waveform",
        "Time–frequency features",
        "Sound-event detection",
        "声音波形",
        "时频特征",
        "声音事件检测"
      ]
    }
  },
  "general-time-series": {
    "overview": [
      "Time-indexed measurements such as weather, financial prices, energy demand, traffic, and industrial process readings. Also includes joint multichannel inputs with heterogeneous sensors.",
      "按时间记录的气象、金融价格、能源负荷、交通流量和工业过程量等，也包括不同传感器联合输入的多通道时序。"
    ],
    "representation": [
      "Retain timestamps, units and missing values. Depending on the task, a record may have multiple rates or a location or device identifier.",
      "保留时间戳、单位及缺测标记。根据任务需要，也可记录通道采样率、地点或设备标识。"
    ],
    "applications": [
      "Forecasting, anomaly detection and fusion can use earlier observations to explain a later outcome when the task permits it.",
      "在任务允许的观测截止时刻内，可以利用历史观测做预测、异常检测或与其他模态融合。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Timed observations",
        "Channel traces",
        "Forecasting",
        "带时间的观测",
        "多通道曲线",
        "序列预测"
      ]
    }
  },
  "spectral-signal": {
    "overview": [
      "A spectrum measures signal strength across a physical axis such as wavelength, frequency or mass-to-charge ratio. It is not a time series unless the axis actually represents time.",
      "光谱或质谱等谱数据记录信号随波长、频率或质荷比等物理量的变化；如果横轴不是时间，就不能把它当成时间序列。"
    ],
    "representation": [
      "Pairs of coordinates and measurements, such as wavelength–reflectance or energy–intensity. The signal may be a dense array on a calibrated grid or a sparse list of peak positions and intensities. Axis units and resolution are needed to compare spectra.",
      "通常是一组坐标和值，例如波长–反射率或能量–强度。顺序沿波长或能量轴排列。数据可以是校准网格上的稠密数组，也可以是由峰位置和强度组成的稀疏列表。比较不同谱时必须知道坐标轴单位和分辨率。"
    ],
    "applications": [
      "Spectra are used to distinguish materials, identify compounds and characterize physical properties. Peak positions and their relative strengths often carry complementary clues.",
      "谱数据用于区分材料、识别化合物和描述物理性质。峰的位置与峰之间的相对强度通常提供不同的线索。"
    ],
    "diagram": {
      "shape": "spectrum",
      "labels": [
        "Measured peaks",
        "Spectral profile",
        "Compound identification",
        "测量峰",
        "谱曲线",
        "化合物识别"
      ]
    }
  },
  "eeg": {
    "overview": [
      "Scalp electrode recordings of brain electrical activity, described by channel, reference and sampling rate.",
      "通过头皮电极记录脑部电活动，通道、参考方式和采样率是信号的一部分。"
    ],
    "representation": [
      "Channel voltages, sampling rate, electrode identifiers and reference information define an EEG recording.",
      "脑电记录包含各通道电压、采样率、电极编号和参考方式。"
    ],
    "applications": [
      "Sleep staging and decoding of event-related responses use the timing and frequency of changes across channels.",
      "睡眠分期和事件相关反应解码利用各通道变化的时序和频率。"
    ],
    "diagram": {
      "shape": "signal",
      "labels": [
        "Scalp electrodes",
        "Channel voltages",
        "Sleep staging",
        "头皮电极",
        "通道电压",
        "睡眠分期"
      ]
    }
  },
  "skeletal-motion": {
    "overview": [
      "A sequence of tracked joint coordinates that represents body pose and motion without storing full video frames. A skeleton represents a body by joint positions and their anatomical connections. It summarizes pose without retaining most information about appearance or surrounding objects.",
      "由按时间排列的关节坐标组成，记录人体姿态和动作，不需要保留完整视频帧。骨架用关节位置及其连接来表示身体。它保留姿态信息，但不保留大部分外观细节和周围物体的信息。"
    ],
    "representation": [
      "For each frame, joint coordinates in two or three dimensions, sometimes with confidence scores. A frame commonly contains named 2D or 3D joints plus confidence values; a sequence adds time. Joint definitions and the coordinate frame must be consistent.",
      "通常逐帧记录二维或三维关节坐标，也可能附带检测置信度。一帧通常包含有名称的二维或三维关节坐标，也可能带有置信度；多帧组成时序。使用时要统一关节定义和坐标系。"
    ],
    "applications": [
      "Skeletons support pose comparison, activity recognition and movement assessment. Joint motion can remain informative when clothing or backgrounds vary.",
      "骨架数据用于姿态比较、活动识别和动作评估。即使服装和背景变化，关节运动往往仍有辨识作用。"
    ],
    "diagram": {
      "shape": "graph",
      "labels": [
        "Body joints",
        "Connected pose",
        "Motion assessment",
        "人体关节",
        "骨架姿态",
        "动作评估"
      ]
    }
  },
  "astronomical-light-curve": {
    "overview": [
      "A light curve follows the brightness of an astronomical object over time. Periodic variation, sudden brightening and gradual fading reflect different kinds of sources and events.",
      "光变曲线记录天体亮度随时间的变化。周期性起伏、突然变亮和逐渐衰减可反映不同的天体及事件。"
    ],
    "representation": [
      "Each observation has a timestamp, brightness, and often a band and measurement uncertainty. Observations often have irregular timestamps, multiple filters and measurement uncertainties. Flux and magnitude use different scales and cannot be interchanged without conversion.",
      "每次观测一般记录时间和亮度，常附带波段及测量不确定性。观测时间常不规则，还可能包含多个滤光波段和测量不确定度。流量与星等使用不同尺度，不能不经转换直接混用。"
    ],
    "applications": [
      "Light curves help classify variable stars and transients, estimate periods and identify unusual events. Colour information across filters can improve distinctions based on time evolution alone.",
      "光变曲线用于分类变星和暂现源、估计周期及识别异常事件。多个波段的颜色信息可补足单看亮度变化时难以区分的情况。"
    ],
    "diagram": {
      "shape": "spectrum",
      "labels": [
        "Irregular observations",
        "Brightness trace",
        "Transient classification",
        "不规则观测",
        "亮度曲线",
        "暂现源分类"
      ]
    }
  },
  "attributes": {
    "overview": [
      "A fixed set of named fields, possibly mixing numbers and categories, such as clinical variables or catalogue measurements. Attributes are structured fields describing named properties of an entity, such as measurements, categories or context. A column is meaningful through its field definition, not merely its numeric index.",
      "由一组固定的具名字段组成，可同时包含数值和类别，例如临床指标或星表属性。属性数据是描述实体的结构化字段，例如测量值、类别或上下文。每一列的含义由字段定义决定，而不是由列号决定。"
    ],
    "representation": [
      "One row usually identifies an entity; columns may be continuous, ordinal or categorical. Units, valid ranges and the distinction between missing and zero should be retained.",
      "通常一行对应一个实体，各列可为连续、顺序或类别变量。应保留计量单位、有效范围，并区分缺失值和零。"
    ],
    "applications": [
      "Attributes support risk prediction and provide context for matching examples or explaining predictions. Clinical attributes, for instance, can complement image evidence in a classification task.",
      "属性可用于风险预测，也能为样本匹配和结果解释提供上下文。例如，临床属性可以在分类任务中补充图像证据。"
    ],
    "diagram": {
      "shape": "matrix",
      "labels": [
        "Named fields",
        "Mixed-type row",
        "Risk prediction",
        "命名字段",
        "混合类型记录",
        "风险预测"
      ]
    }
  },
  "auditory-spike-stream": {
    "overview": [
      "A timestamped stream of spikes from auditory channels. Unlike a waveform, it records when events fire rather than sampling amplitude at each step. An auditory spike stream encodes sound as discrete events, often generated by an artificial auditory front end. It records event timing and channel activity rather than continuous amplitude.",
      "由带时间戳的听觉通道脉冲组成。它记录事件何时触发，而非逐时刻记录波形振幅。听觉脉冲流将声音编码为离散事件，常由模拟听觉处理的前端生成。记录重点是事件时刻和通道活动，而不是连续振幅。"
    ],
    "representation": [
      "Events can be stored as timestamp–channel pairs, optionally with an event type. Binning them creates a count matrix but loses timing detail within each bin.",
      "事件可保存为时间戳与通道的配对，并可附加类型。按时间窗计数可以得到矩阵，但会丢失窗内的精确时序。"
    ],
    "applications": [
      "These streams are used in event-driven sound recognition and to evaluate spiking models. Timing can be informative when two sounds have similar aggregate event counts.",
      "脉冲流用于事件驱动的声音识别和脉冲模型评估。当两种声音的事件总数近似时，具体发生时刻仍可能提供区分线索。"
    ],
    "diagram": {
      "shape": "events",
      "labels": [
        "Timed spikes",
        "Channel event raster",
        "Event-based recognition",
        "带时间的脉冲",
        "通道事件图",
        "事件驱动识别"
      ]
    }
  },
  "visual-event-stream": {
    "overview": [
      "Event cameras report changes in brightness at individual pixels as they happen. Their output is asynchronous, unlike video that records a full frame at each sampling instant.",
      "事件相机在单个像素亮度变化时发出事件。它异步输出数据，与每次采样都记录完整画面的视频不同。"
    ],
    "representation": [
      "A sparse event list, typically (time, x, y, polarity), rather than a stack of video frames. An event typically stores time, pixel coordinates and the polarity of the brightness change. Frame-like accumulations can be useful but discard some fine timing.",
      "通常是（时间、横坐标、纵坐标、极性）的稀疏事件列表，而不是堆叠的视频帧。事件通常记录时间、像素坐标以及亮度升降的极性。将事件累积成类似图像的形式很方便，但会丢失部分精确时间信息。"
    ],
    "applications": [
      "Event streams support fast motion estimation and tracking under changing illumination. Pairing them with conventional images recovers appearance details that static parts of an event stream do not show.",
      "视觉事件流用于快速运动估计和变化光照下的跟踪。与普通图像配对时，可补充事件流中静止区域缺少的外观细节。"
    ],
    "diagram": {
      "shape": "events",
      "labels": [
        "Pixel changes",
        "Signed timed events",
        "Fast-motion tracking",
        "像素亮度变化",
        "带极性的时序事件",
        "快速运动跟踪"
      ]
    }
  },
  "smiles": {
    "overview": [
      "A line notation that uses symbols to describe a molecule’s atoms and bonds, including stereochemistry when specified. SMILES encodes molecular connectivity in a compact text notation. The letters, branch markers and ring indices describe a graph rather than a sentence in natural language.",
      "用一行符号表示分子的原子和化学键，也可显式标注立体化学信息。SMILES 用紧凑的字符串编码分子的连接关系。元素符号、分支标记和环编号共同描述一个图，而不是自然语言句子。"
    ],
    "representation": [
      "A string such as CCO. The string describes chemical connectivity rather than an observed 3D conformation. One molecule may have several valid strings; a canonicalization scheme chooses one consistently. Stereochemical information is included only when specified by the notation. TopDr reports SMILES as the upstream molecular representation for GDSC2, CTRP v2 and CCLE–PRISM. The benchmark uses the publisher-supplied 881-dimensional molecular fingerprints as inputs.",
      "例如 CCO 这样的字符串。它描述原子的连接关系，不等同于某次测得的三维构象。同一个分子可以有多种合法字符串，规范化方法用于一致地选取其中一种。只有字符串显式标注时，立体化学信息才会包含在内。TopDr 报告 GDSC2、CTRP v2 和 CCLE–PRISM 的上游分子表示为 SMILES。基准实际使用发布方提供的 881 维分子指纹作为输入。"
    ],
    "applications": [
      "SMILES is used for molecular property prediction, similarity search and generative modelling. The representation is convenient for sequence models, while a molecular graph can expose adjacency explicitly.",
      "SMILES 用于分子性质预测、相似性检索和分子生成。字符串便于输入序列模型，而分子图可显式提供相邻关系。"
    ],
    "diagram": {
      "shape": "tokens",
      "labels": [
        "Molecular notation",
        "Token sequence",
        "Property prediction",
        "分子字符串",
        "词元序列",
        "性质预测"
      ]
    }
  },
  "protein-sequence": {
    "overview": [
      "The ordered amino-acid residues of a protein, commonly written as one-letter symbols. A protein sequence specifies the order of amino acids in a chain. It carries information about a protein but does not directly encode a unique measured three-dimensional conformation.",
      "按顺序排列的蛋白质氨基酸残基，通常用单字母符号表示。蛋白质序列记录一条链中氨基酸的排列顺序。它携带蛋白质信息，但不直接记录一套实测的三维构象。"
    ],
    "representation": [
      "An ordered string of residue symbols, often stored in FASTA; coordinates are not part of the primary sequence. Sequences are often stored in FASTA and mapped to residue tokens. Sequence length, chain boundaries and ambiguous residues require explicit handling when comparing examples.",
      "由氨基酸符号按顺序组成，常存为 FASTA；序列本身不含空间坐标。序列常以 FASTA 保存，并映射为氨基酸词元。比较样本时，需要处理序列长度、链边界和不确定位点。"
    ],
    "applications": [
      "Protein sequences are used to infer functional relationships and as inputs to drug–target affinity models. A structure measurement can add geometry that a sequence alone does not explicitly provide.",
      "蛋白质序列可用于分析功能关系，也可作为药物与靶点亲和力预测的输入。结构测量能提供序列未显式记录的空间几何。"
    ],
    "diagram": {
      "shape": "tokens",
      "labels": [
        "Amino acids",
        "Residue sequence",
        "Function classification",
        "氨基酸",
        "残基序列",
        "功能分类"
      ]
    }
  },
  "3d-molecular-structure": {
    "overview": [
      "The three-dimensional arrangement of a molecule’s atoms, typically expressed as coordinates for one conformation. A 3D molecular structure places atoms in space. Unlike a connectivity string, it distinguishes conformations of the same molecule that share the same bonds.",
      "分子原子在三维空间的排列，通常用某个构象下的原子坐标表示。三维分子结构记录原子在空间中的位置。与只描述连接的字符串不同，它能区分连接方式相同但空间形状不同的构象。"
    ],
    "representation": [
      "A list of atoms with x, y, and z coordinates, often with bonds. One molecule can have multiple conformations. A structure normally contains atom types and Cartesian coordinates, sometimes with bonds or multiple conformers. Rigid rotation should not change geometry-dependent conclusions.",
      "原子列表附带三维坐标，常包含键连接信息。同一分子可以有不同空间构象。结构通常包含原子类型和笛卡尔坐标，也可附带化学键或多个构象。整体旋转不应改变依赖相对几何的结论。"
    ],
    "applications": [
      "Atomic geometry supports conformer comparison and molecular property prediction. Distance and angle information can distinguish cases with equal connectivity but different shapes.",
      "原子几何可用于构象比较和分子性质预测。距离与角度可以区分连接关系相同而空间形状不同的情况。"
    ],
    "diagram": {
      "shape": "graph",
      "labels": [
        "Atom positions",
        "Spatial geometry",
        "Conformer comparison",
        "原子位置",
        "空间几何",
        "构象比较"
      ]
    }
  },
  "crystal-structure": {
    "overview": [
      "A crystal structure describes a periodic arrangement of atomic sites. A unit cell and its translations reproduce the extended material, so an isolated molecule is not an equivalent representation.",
      "晶体结构描述原子位点的周期排列。通过平移重复晶胞可得到延展的材料结构，因此孤立分子不能等价表示它。"
    ],
    "representation": [
      "Lattice vectors and fractional coordinates within a repeating cell, often stored in a CIF file. A crystal file typically stores lattice vectors, site species and fractional positions, sometimes with symmetry and partial occupancies. Equivalent unit cells can encode the same periodic structure.",
      "常见形式是晶格矢量和重复晶胞内的分数坐标，例如 CIF 文件中的表示。晶体文件通常记录晶格向量、位点元素和分数坐标，也可记录对称性和占位率。不同的等价晶胞可能表示同一个周期结构。"
    ],
    "applications": [
      "Crystal structures are used to classify materials, predict their properties and compare phases. Periodic geometry can be combined with measured composition or electronic fields.",
      "晶体结构用于材料分类、性质预测和物相比较。周期几何可与实测成分或电子密度场结合使用。"
    ],
    "diagram": {
      "shape": "cube",
      "labels": [
        "Lattice and sites",
        "Periodic unit cell",
        "Phase classification",
        "晶格和位点",
        "周期晶胞",
        "物相分类"
      ]
    }
  }
};

articles['multispectral-image'] = {
 overview: ['A multispectral camera measures several selected wavelength ranges over one scene. It can record near infrared alongside visible light, revealing differences between surfaces that look alike to the eye.', '多光谱相机在同一片区域分别记录几个选定波段的光。普通彩色照片能呈现人眼熟悉的红、绿、蓝，多光谱影像还可以保留近红外和短波红外等信息。两块看起来一样绿的农田，在这些波段上可能有明显差异。'],
 representation: ['Each band is a grid. Align them on a common map before stacking. Three bands chosen for a screen composite represent only part of the original measurement.', '每个波段都可以单独画成一张灰度图。将它们配准到同一张地图上，再沿波段方向叠放，每个位置便有一组读数。显示器一次只能把其中三路映射到红、绿、蓝，合成图无法还原其余波段。'],
 applications: ['Vegetation reflects much more near infrared than open water. Comparing bands helps delineate shorelines, trace flooded fields and monitor crop cover across dates.', '在近红外波段，茂盛植被往往反射较强，开阔水面则较暗。沿河两岸比较这些读数，可以勾出水陆边界。把洪水前后配准的影像放在一起，还能查看哪些农田被淹。'],
 diagram:{shape:'cube',labels:['Selected bands','Aligned stack','Flood mapping','选定波段','配准后的波段栈','淹水范围']}
}

articles['3d-point-cloud'] = {
  overview: ['A point cloud records sampled positions in three-dimensional space. A LiDAR survey of a tree can capture the crown and parts of the branches and trunk. Return density depends on the sensor and what it can see.', '点云记录三维空间中的采样位置。对树木进行激光雷达测量时，回波可以覆盖树冠、部分枝干和树干。各处点的密度取决于传感器和观测遮挡。'],
  representation: ['An XYZ cloud is an unordered array with one row per point. Keep the coordinate frame and units with the data. A crop can retain the geometry of one tree crown while omitting plot identifiers and species annotations.', 'XYZ 点云是每行对应一个点的无序数组。应同时记录坐标系和单位。裁切可以保留单株树冠的几何形状，并将地块编号和物种标注留在输入之外。'],
  applications: ['Point clouds support object recognition, scene mapping and forestry. Pairing a crown with its corresponding RGB image lets a model use structural information together with the texture and colour of the canopy.', '点云用于物体识别、场景制图和林业。将树冠点云与同一树冠的 RGB 影像配对，可以结合三维结构与冠层的纹理和颜色。'],
  diagram: { shape: 'cube', labels: ['XYZ returns', 'Local point groups', 'Crown recognition', 'XYZ 回波', '局部点组', '树冠识别'] }
};
