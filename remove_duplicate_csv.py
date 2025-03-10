import pandas as pd

df = pd.read_csv("chinese_constitutes_data.csv")
print(df.columns)  # 打印所有列名


def remove_duplicates(input_file, output_file):
    # 读取CSV文件
    df = pd.read_csv(input_file)

    # 按第一列去重，仅保留第一次出现的行
    df_cleaned = df.drop_duplicates(subset=df.columns[0], keep='first')

    # 保存去重后的CSV文件
    df_cleaned.to_csv(output_file, index=False)

    print(f"去重后的数据已保存到 {output_file}")


# 示例用法

input_csv = "constitutes_data.csv"  # 输入CSV文件
output_csv = "constitutes_data_remove_duplicate.csv"  # 输出CSV文件
remove_duplicates(input_csv, output_csv)