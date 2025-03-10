import pandas as pd

# 读取两个CSV文件
chinese_constitutes_data = pd.read_csv('chinese_constitutes_data_remove_duplicate.csv')
classification_data = pd.read_csv('中药分类数据.csv')

# 创建一个字典，用于存储中药名称和分类的映射关系
classification_dict = dict(zip(classification_data.iloc[:, 0], classification_data.iloc[:, 1]))

# 定义一个函数，用于匹配并返回分类信息
def get_classification(name):
    return classification_dict.get(name, None)  # 如果匹配不到，返回None

# 将匹配到的分类信息赋值给chinese_constitutes_data的第八列
chinese_constitutes_data[6] = chinese_constitutes_data.iloc[:, 0].apply(get_classification)

# 保存更新后的数据到新的CSV文件
chinese_constitutes_data.to_csv('chinese_constitutes_data_updated.csv', index=False)

print("匹配完成，结果已保存到 chinese_constitutes_data_updated.csv")